package com.autotrack.auth.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class PendingAgentDTO {
    private Long userId;
    private String userName;
    private String status;
    private String name;
    private String specialization;
    private Long contactInfo;
}
