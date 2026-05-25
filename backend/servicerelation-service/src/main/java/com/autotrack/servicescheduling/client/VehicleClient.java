package com.autotrack.servicescheduling.client;

import com.autotrack.servicescheduling.Dto.VehicleDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@FeignClient(name = "vehicleservice")
public interface VehicleClient {
    @GetMapping("/api/vehicles/customer/{vId}")
    VehicleDTO getVehicleById(@RequestHeader("X-USER-ID") Long customerId,
                              @PathVariable("vId") Long vId);

    @GetMapping("/api/vehicles/internal/{vehicleId}")
    VehicleDTO getVehicleByIdInternal(@PathVariable("vehicleId") Long vehicleId);

    @GetMapping("/api/vehicles/customer")
    List<VehicleDTO> getVehiclesByCustomer(@RequestHeader("X-USER-ID") Long customerId);
}
