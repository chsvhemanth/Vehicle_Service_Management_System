package com.autotrack.invoiceservice.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class InvoiceLineItemDTO {
    private Long partId;
    private String partName;
    private int quantity;
    private double unitPrice;
    private double subtotal;
}
