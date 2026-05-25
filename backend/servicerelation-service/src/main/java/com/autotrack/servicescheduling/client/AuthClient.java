package com.autotrack.servicescheduling.client;

import com.autotrack.servicescheduling.Dto.CustomerDTO;
import com.autotrack.servicescheduling.Dto.ServiceAgentDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "authservice")
public interface AuthClient {

    @GetMapping("/auth/internal/customer/{customerId}")
    CustomerDTO getCustomerById(@PathVariable("customerId") Long customerId);

    @GetMapping("/auth/internal/agent/{agentId}")
    ServiceAgentDTO getAgentById(@PathVariable("agentId") Long agentId);
}
