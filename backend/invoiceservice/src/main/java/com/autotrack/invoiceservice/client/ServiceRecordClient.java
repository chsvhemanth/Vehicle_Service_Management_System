package com.autotrack.invoiceservice.client;

import com.autotrack.invoiceservice.dto.ServiceFullDetailsDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;

@FeignClient(name = "servicescheduling", contextId = "serviceRecordClient")
public interface ServiceRecordClient {

    @GetMapping("/api/serviceRecord/{serviceId}")
    ServiceFullDetailsDTO getFullDetails(@PathVariable("serviceId") Long serviceId);
}