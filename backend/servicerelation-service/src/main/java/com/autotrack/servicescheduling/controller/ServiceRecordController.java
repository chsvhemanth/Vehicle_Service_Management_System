package com.autotrack.servicescheduling.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.autotrack.servicescheduling.Dto.AgentServiceListDto;
import com.autotrack.servicescheduling.Dto.PartsDto;
import com.autotrack.servicescheduling.Dto.ServiceFullDetailsDto;
import com.autotrack.servicescheduling.Dto.ServiceListDto;
import com.autotrack.servicescheduling.Dto.ServiceRequestDto;
import com.autotrack.servicescheduling.Dto.ServiceResponseDto;
import com.autotrack.servicescheduling.model.ServiceRecord;
import com.autotrack.servicescheduling.service.ServiceRecordService;

import jakarta.validation.Valid;
import lombok.extern.slf4j.Slf4j;

@RestController
@Slf4j
@RequestMapping("/api/serviceRecord")
public class ServiceRecordController {

    @Autowired
    private ServiceRecordService serviceRecordService;

    // CREATE service record
    @PostMapping
    public ServiceResponseDto createServiceRecord(
            @RequestHeader("X-USER-ID") Long userId,
            @Valid @RequestBody ServiceRequestDto serviceRequestDto) {
        log.info("API REQUEST: Create service | vehicleId={}", serviceRequestDto.getVehicleId());
        return serviceRecordService.createServiceRecord(userId, serviceRequestDto);
    }

    // UPDATE service record details
    @PutMapping("/{id}")
    public String updateServiceRecord(@PathVariable Long id, @RequestBody ServiceRecord serviceRecord) {
        log.info("API REQUEST: Update service record | serviceId={}", id);
        serviceRecord.setServiceId(id);
        return serviceRecordService.updateServiceRecord(serviceRecord);
    }

    // DELETE service record
    @DeleteMapping("/{id}")
    public String deleteServiceRecord(@PathVariable Long id) {
        log.info("API REQUEST: Delete service record | serviceId={}", id);
        return serviceRecordService.deleteServiceRecord(id);
    }

    // GET service full details
    @GetMapping("/{serviceId}")
    public ServiceFullDetailsDto getFullDetails(@PathVariable Long serviceId) {
        log.info("API REQUEST: Fetch full service details | serviceId={}", serviceId);
        return serviceRecordService.getFullServiceDetails(serviceId);
    }

    // AGENT adds parts to service
    @PatchMapping("/{serviceId}/parts")
    public String addPartsToService(
            @PathVariable Long serviceId,
            @RequestHeader("X-USER-ID") Long agentId,
            @RequestBody List<PartsDto> parts) {
        log.info("API REQUEST: Agent {} adding parts to service {}", agentId, serviceId);
        return serviceRecordService.requestPartsForService(serviceId, agentId, parts);
    }

    // AGENT accepts service
    @PatchMapping("/{id}/accept")
    public String acceptStatus(
            @PathVariable Long id,
            @RequestHeader("X-USER-ID") Long agentId) {
        log.info("API REQUEST: Agent {} accepting service {}", agentId, id);
        return serviceRecordService.acceptStatus(id, agentId);
    }

    // AGENT completes service
    @PatchMapping("/{id}/complete")
    public String updateStatus(@PathVariable Long id) {
        log.info("API REQUEST: Complete service | serviceId={}", id);
        return serviceRecordService.updateStatus(id);
    }

    // CANCEL service
    @PatchMapping("/{id}/cancel")
    public String cancelStatus(@PathVariable Long id) {
        log.info("API REQUEST: Cancel service | serviceId={}", id);
        return serviceRecordService.cancelStatus(id);
    }

    // GET all PENDING services (available jobs for agents to accept)
    @GetMapping("/pending")
    public List<ServiceListDto> getPendingServices() {
        log.info("API REQUEST: Fetch all pending (available) service jobs");
        return serviceRecordService.getPendingServiceList();
    }

    // GET customer service list
    @GetMapping("/customer/{customerID}")
    public List<ServiceListDto> getCustomerServiceList(@PathVariable Long customerID) {
        log.info("API REQUEST: Fetch customer service list | customerId={}", customerID);
        return serviceRecordService.getCustomerServiceList(customerID);
    }

    // GET agent service list
    @GetMapping("/agent/{agentId}")
    public List<AgentServiceListDto> getAgentServiceList(@PathVariable Long agentId) {
        log.info("API REQUEST: Fetch agent service list | agentId={}", agentId);
        return serviceRecordService.getAgentServiceList(agentId);
    }
}
