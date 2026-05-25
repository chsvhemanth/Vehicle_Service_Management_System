package com.autotrack.auth.repository;

import com.autotrack.auth.model.Customer;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface CustomerRepository extends JpaRepository<Customer, Long> {
    Optional<Customer> findByUser_UserName(String userName);
}
