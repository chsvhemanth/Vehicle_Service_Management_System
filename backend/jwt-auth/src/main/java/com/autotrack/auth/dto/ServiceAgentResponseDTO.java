package com.autotrack.auth.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ServiceAgentResponseDTO {
    private Long serviceAgentId;
    private String name;
    private Long contactInfo;
    private String specialization;
}
