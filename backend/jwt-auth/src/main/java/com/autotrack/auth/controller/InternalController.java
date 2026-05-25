package com.autotrack.auth.controller;

import com.autotrack.auth.dto.CustomerResponseDTO;
import com.autotrack.auth.dto.ServiceAgentResponseDTO;
import com.autotrack.auth.model.Customer;
import com.autotrack.auth.model.ServiceAgent;
import com.autotrack.auth.repository.CustomerRepository;
import com.autotrack.auth.repository.ServiceAgentRepository;
import com.autotrack.auth.exception.UserNotFoundException;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth/internal")
public class InternalController {

    private final CustomerRepository customerRepository;
    private final ServiceAgentRepository serviceAgentRepository;

    public InternalController(CustomerRepository customerRepository,
                               ServiceAgentRepository serviceAgentRepository) {
        this.customerRepository = customerRepository;
        this.serviceAgentRepository = serviceAgentRepository;
    }

    @GetMapping("/customer/{customerId}")
    public ResponseEntity<CustomerResponseDTO> getCustomerById(@PathVariable Long customerId) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new UserNotFoundException("Customer not found with id: " + customerId));

        CustomerResponseDTO dto = new CustomerResponseDTO(
                customer.getCustomerId(),
                customer.getName(),
                customer.getContactInfo(),
                customer.getEmail()
        );
        return ResponseEntity.ok(dto);
    }

    @GetMapping("/agent/{agentId}")
    public ResponseEntity<ServiceAgentResponseDTO> getAgentById(@PathVariable Long agentId) {
        // Try by service_agent_id first, fallback to user_id
        ServiceAgent agent = serviceAgentRepository.findById(agentId)
                .or(() -> serviceAgentRepository.findByUser_UserId(agentId))
                .orElseThrow(() -> new UserNotFoundException("Service agent not found with id: " + agentId));

        ServiceAgentResponseDTO dto = new ServiceAgentResponseDTO(
                agent.getServiceAgentId(),
                agent.getName(),
                agent.getContactInfo(),
                agent.getSpecialization()
        );
        return ResponseEntity.ok(dto);
    }
}
