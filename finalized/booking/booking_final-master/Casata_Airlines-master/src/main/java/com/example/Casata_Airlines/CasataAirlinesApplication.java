package com.example.Casata_Airlines;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.openfeign.EnableFeignClients;

@SpringBootApplication
@EnableFeignClients
public class CasataAirlinesApplication {

	public static void main(String[] args) {
		SpringApplication.run(CasataAirlinesApplication.class, args);
	}

}
