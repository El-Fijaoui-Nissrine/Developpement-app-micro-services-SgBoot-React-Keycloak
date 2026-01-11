package com.project.gateway_service.filter;


import lombok.extern.slf4j.Slf4j;
import org.springframework.cloud.gateway.filter.GatewayFilter;
import org.springframework.cloud.gateway.filter.factory.AbstractGatewayFilterFactory;
import org.springframework.stereotype.Component;
import reactor.core.publisher.Mono;

@Component
@Slf4j
public class LoggingGatewayFilterFactory extends AbstractGatewayFilterFactory<LoggingGatewayFilterFactory.Config> {

    public LoggingGatewayFilterFactory() {
        super(Config.class);
    }

    @Override
    public GatewayFilter apply(Config config) {
        return (exchange, chain) -> {
            log.info("========== Requête Gateway ==========");
            log.info("Méthode: {}", exchange.getRequest().getMethod());
            log.info("URI: {}", exchange.getRequest().getURI());
            log.info("Path: {}", exchange.getRequest().getPath());

            // Log des headers d'authentification
            if (exchange.getRequest().getHeaders().containsKey("Authorization")) {
                log.info("Header Authorization présent");
            }

            return chain.filter(exchange).then(Mono.fromRunnable(() -> {
                log.info("Status Code: {}", exchange.getResponse().getStatusCode());
                log.info("=====================================");
            }));
        };
    }

    public static class Config {
        // Configuration properties if needed
    }
}
