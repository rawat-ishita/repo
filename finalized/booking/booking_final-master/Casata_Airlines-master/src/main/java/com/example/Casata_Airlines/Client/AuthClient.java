package com.example.Casata_Airlines.Client;

import com.example.Casata_Airlines.DTO.UserDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(
        name = "auth-service",
        url = "${authservice.service.url}"
)
public interface AuthClient {

    @GetMapping("/auth/user/{email}")
    UserDTO getUserByEmail(
            @PathVariable String email
    );
}
