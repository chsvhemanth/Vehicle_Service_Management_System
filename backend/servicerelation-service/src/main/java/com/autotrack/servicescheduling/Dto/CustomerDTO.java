package com.autotrack.servicescheduling.Dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CustomerDTO {
    private Long customerId;
    private String name;
    private Long contactInfo;
    private String email;
}
