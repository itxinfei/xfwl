package com.itxinfei.logistics.optimizer;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;

@SpringBootApplication
@EnableDiscoveryClient
@ConfigurationPropertiesScan
public class LogisticsOptimizerApplication {

    public static void main(String[] args) {
        SpringApplication.run(LogisticsOptimizerApplication.class, args);
    }
}
