package com.autotrack.auth.controller;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.*;
import com.autotrack.auth.dto.PendingAgentDTO;
import com.autotrack.auth.dto.ServiceAgentApprovalRequest;
import com.autotrack.auth.service.AdminService;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.annotation.ExceptionHandler;

@RestController
@RequestMapping("/admin")
public class AdminController {

    private static final Logger logger = LoggerFactory.getLogger(AdminController.class);
    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/pending-agents")
    public ResponseEntity<List<PendingAgentDTO>> getPendingAgents() {
        logger.info("GET /admin/pending-agents called");
        return ResponseEntity.ok(adminService.getPendingAgents());
    }

    @PostMapping("/approve")
    public String approveServiceAgent(@Valid @RequestBody ServiceAgentApprovalRequest request, HttpServletRequest head) {
        String role = head.getHeader("X-USER-ROLE");

        logger.debug("Approval endpoint called by role: {}", role);
        logger.info("Approval request received for userId: {}", request.getUserId());
        String result = adminService.approveServiceAgent(request);
        logger.info("Approval result for userId {}: {}", request.getUserId(), result);
        return result;
    }

// ... inside your AuthController class ...

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<String> handleAccessDenied(AccessDeniedException e) {
        logger.warn("Access denied to /admin endpoint: {}", e.getMessage());
        return ResponseEntity
                .status(HttpStatus.FORBIDDEN)
                .body("You do not have the required ADMIN role to access this resource.");
    }
}
