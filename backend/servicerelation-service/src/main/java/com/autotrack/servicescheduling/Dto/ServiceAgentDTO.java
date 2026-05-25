package com.autotrack.servicescheduling.Dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ServiceAgentDTO {
    private Long serviceAgentId;
    private String name;
    private Long contactInfo;
    private String specialization;
}
