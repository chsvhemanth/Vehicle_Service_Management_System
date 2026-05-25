package com.autotrack.auth.repository;

import com.autotrack.auth.model.ServiceAgent;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface ServiceAgentRepository extends JpaRepository<ServiceAgent, Long> {
    Optional<ServiceAgent> findByUser_UserName(String userName);
    Optional<ServiceAgent> findByUser_UserId(Long userId);
}
