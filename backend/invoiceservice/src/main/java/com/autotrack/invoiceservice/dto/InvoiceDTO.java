package com.autotrack.invoiceservice.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class InvoiceDTO {

    private Long invoiceId;
    private String paymentStatus;

    private Long serviceId;
    private String serviceType;
    private LocalDate scheduledDate;
    private LocalDate completionDate;

    private String vehicleModel;
    private String vehicleVin;
    private String agentName;
    private Long customerId;

    private double laborFee;
    private double partsCost;
    private double totalAmount;

    private List<InvoiceLineItemDTO> lineItems;
}
