package com.autotrack.invoiceservice.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

import com.autotrack.invoiceservice.client.ServicePartRelationClient;
import com.autotrack.invoiceservice.client.ServiceRecordClient;
import com.autotrack.invoiceservice.client.SparePartClient;
import com.autotrack.invoiceservice.dto.ServicePartRelationDTO;
import com.autotrack.invoiceservice.dto.InvoiceDTO;
import com.autotrack.invoiceservice.dto.InvoiceLineItemDTO;
import com.autotrack.invoiceservice.dto.PartsDTO;
import com.autotrack.invoiceservice.dto.ServiceFullDetailsDTO;
import com.autotrack.invoiceservice.dto.SparePartDTO;
import com.autotrack.invoiceservice.exception.InvalidPaymentStatusException;
import com.autotrack.invoiceservice.exception.InvoiceGenerationException;
import com.autotrack.invoiceservice.exception.ResourceNotFoundException;
import com.autotrack.invoiceservice.model.Invoice;
import com.autotrack.invoiceservice.repository.InvoiceRepository;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class InvoiceService {

    private static final Logger logger = LoggerFactory.getLogger(InvoiceService.class);
    private static final Set<String> VALID_PAYMENT_STATUSES = Set.of("PAID", "UNPAID", "PENDING");

    @Autowired
    private InvoiceRepository invoiceRepository;

    @Autowired
    private SparePartClient spareClient;

    @Autowired
    private ServiceRecordClient schedulingClient;

    @Autowired
    private ServicePartRelationClient servicePartRelationClient;

    public InvoiceDTO generateInvoice(Long serviceId) {
        logger.info("Initiating invoice generation for service ID: {}", serviceId);

        List<Invoice> existingInvoices = invoiceRepository.findByServiceId(serviceId);
        if (!existingInvoices.isEmpty()) {
            logger.warn("Invoice already exists for service ID: {}. Returning existing.", serviceId);
            return convertToDTOHydrated(existingInvoices.get(0));
        }

        ServiceFullDetailsDTO serviceDetails = schedulingClient.getFullDetails(serviceId);

        if (serviceDetails.getStatus() == null || !serviceDetails.getStatus().equalsIgnoreCase("Completed")) {
            throw new InvoiceGenerationException(
                "Invoice can only be generated for completed services. Current status: " + serviceDetails.getStatus()
            );
        }

        double laborFee = calculateLaborFee(serviceDetails.getServiceType());
        double partsCost = 0.0;
        List<InvoiceLineItemDTO> lineItems = new ArrayList<>();

        if (serviceDetails.getPartsList() != null && !serviceDetails.getPartsList().isEmpty()) {

            Map<Long, Integer> consolidatedParts = serviceDetails.getPartsList().stream()
                    .collect(Collectors.groupingBy(
                            PartsDTO::getPartId,
                            Collectors.summingInt(PartsDTO::getQuantityUsed)
                    ));

            List<Long> partIds = consolidatedParts.keySet().stream().toList();
            List<SparePartDTO> sparePartsList = spareClient.getSpareParts(partIds);
            Map<Long, SparePartDTO> spareMap = sparePartsList.stream()
                    .collect(Collectors.toMap(SparePartDTO::getPartId, s -> s));

            for (Map.Entry<Long, Integer> entry : consolidatedParts.entrySet()) {
                SparePartDTO spare = spareMap.get(entry.getKey());
                if (spare != null) {
                    double subtotal = spare.getCost() * entry.getValue();
                    partsCost += subtotal;
                    lineItems.add(new InvoiceLineItemDTO(
                            spare.getPartId(),
                            spare.getName(),
                            entry.getValue(),
                            spare.getCost(),
                            subtotal
                    ));
                    logger.info("Part: {} x {} @ ${} = ${}", spare.getName(), entry.getValue(), spare.getCost(), subtotal);
                }
            }
        }

        double totalAmount = laborFee + partsCost;

        Invoice invoice = new Invoice();
        invoice.setAmount(totalAmount);
        invoice.setPaymentStatus("UNPAID");
        invoice.setServiceId(serviceId);
        Invoice saved = invoiceRepository.save(invoice);
        logger.info("Invoice generated. Labor: ${}, Parts: ${}, Total: ${}", laborFee, partsCost, totalAmount);

        return buildDTO(saved, serviceDetails, laborFee, partsCost, totalAmount, lineItems);
    }

    public List<InvoiceDTO> getAllInvoices() {
        return invoiceRepository.findAll().stream()
                .map(this::convertToDTOHydrated)
                .collect(Collectors.toList());
    }

    public Optional<InvoiceDTO> getInvoiceById(Long id) {
        return invoiceRepository.findById(id).map(this::convertToDTOHydrated);
    }

    public List<InvoiceDTO> getInvoicesByPaymentStatus(String status) {
        return invoiceRepository.findByPaymentStatus(status).stream()
                .map(this::convertToDTOHydrated)
                .collect(Collectors.toList());
    }

    public List<InvoiceDTO> getInvoicesByServiceId(Long serviceId) {
        return invoiceRepository.findByServiceId(serviceId).stream()
                .map(this::convertToDTOHydrated)
                .collect(Collectors.toList());
    }

    public InvoiceDTO updatePaymentStatus(Long invoiceId, String status) {
        if (status == null || status.isBlank()) {
            throw new InvalidPaymentStatusException("Payment status must not be empty.");
        }
        if (!VALID_PAYMENT_STATUSES.contains(status.toUpperCase())) {
            throw new InvalidPaymentStatusException(
                "Invalid payment status: '" + status + "'. Allowed values: PAID, UNPAID, PENDING"
            );
        }

        Invoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new ResourceNotFoundException("Invoice not found for id: " + invoiceId));

        invoice.setPaymentStatus(status.toUpperCase());
        Invoice saved = invoiceRepository.save(invoice);
        logger.info("Updated payment status to {} for invoice {}", status, invoiceId);
        return convertToDTOHydrated(saved);
    }

    private double calculateLaborFee(String serviceType) {
        if (serviceType == null) return 50.0;
        return switch (serviceType.toLowerCase()) {
            case "standard oil change" -> 25.0;
            case "brake replacement" -> 150.0;
            case "engine swap" -> 800.0;
            default -> 50.0;
        };
    }

    private InvoiceDTO convertToDTOHydrated(Invoice invoice) {
        try {
            ServiceFullDetailsDTO details = schedulingClient.getFullDetails(invoice.getServiceId());
            double laborFee = calculateLaborFee(details.getServiceType());

            List<InvoiceLineItemDTO> lineItems = buildLineItems(invoice.getServiceId());
            double partsCost = lineItems.stream().mapToDouble(InvoiceLineItemDTO::getSubtotal).sum();

            return buildDTO(invoice, details, laborFee, partsCost, invoice.getAmount(), lineItems);
        } catch (Exception e) {
            logger.error("Failed to hydrate invoice {}: {}", invoice.getInvoiceId(), e.getMessage());
            return convertToDTO(invoice);
        }
    }

    private List<InvoiceLineItemDTO> buildLineItems(Long serviceId) {
        try {
            List<ServicePartRelationDTO> relations = servicePartRelationClient.getRelationsByServiceId(serviceId);
            if (relations == null || relations.isEmpty()) return new ArrayList<>();

            Map<Long, Integer> consolidated = relations.stream()
                    .collect(Collectors.groupingBy(
                            ServicePartRelationDTO::getPartId,
                            Collectors.summingInt(ServicePartRelationDTO::getQuantityUsed)
                    ));

            List<Long> partIds = consolidated.keySet().stream().toList();
            List<SparePartDTO> spareParts = spareClient.getSpareParts(partIds);
            Map<Long, SparePartDTO> spareMap = spareParts.stream()
                    .collect(Collectors.toMap(SparePartDTO::getPartId, s -> s));

            List<InvoiceLineItemDTO> lineItems = new ArrayList<>();
            for (Map.Entry<Long, Integer> entry : consolidated.entrySet()) {
                SparePartDTO spare = spareMap.get(entry.getKey());
                if (spare != null) {
                    double subtotal = spare.getCost() * entry.getValue();
                    lineItems.add(new InvoiceLineItemDTO(
                            spare.getPartId(),
                            spare.getName(),
                            entry.getValue(),
                            spare.getCost(),
                            subtotal
                    ));
                }
            }
            return lineItems;
        } catch (Exception e) {
            logger.error("Failed to build line items for serviceId {}: {}", serviceId, e.getMessage());
            return new ArrayList<>();
        }
    }

    private InvoiceDTO buildDTO(Invoice invoice, ServiceFullDetailsDTO details,
                                 double laborFee, double partsCost, double totalAmount,
                                 List<InvoiceLineItemDTO> lineItems) {
        return new InvoiceDTO(
                invoice.getInvoiceId(),
                invoice.getPaymentStatus(),
                details.getServiceId(),
                details.getServiceType(),
                details.getScheduledDate(),
                details.getCompletionDate(),
                details.getVehicleModel(),
                details.getVehicleVin(),
                details.getAgentName(),
                details.getAgentId(),
                laborFee,
                partsCost,
                totalAmount,
                lineItems
        );
    }

    private InvoiceDTO convertToDTO(Invoice invoice) {
        return new InvoiceDTO(
                invoice.getInvoiceId(),
                invoice.getPaymentStatus(),
                invoice.getServiceId(),
                null, null, null, null, null, null, null,
                0.0, 0.0,
                invoice.getAmount(),
                null
        );
    }
}
