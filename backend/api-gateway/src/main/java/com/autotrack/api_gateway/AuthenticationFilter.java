package com.autotrack.api_gateway;

import com.autotrack.api_gateway.exception.AuthTokenValidationException;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cloud.gateway.filter.GatewayFilter;
import org.springframework.cloud.gateway.filter.factory.AbstractGatewayFilterFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.nio.charset.StandardCharsets;
import java.security.Key;

@Component
public class AuthenticationFilter extends AbstractGatewayFilterFactory<AuthenticationFilter.Config> {

    private static final Logger logger = LoggerFactory.getLogger(AuthenticationFilter.class);
    private static final String SECRET_KEY = "ce0c009ceb2f3aaeee297a862ba4ebb67b62e6dd896ee993206acc53ee7d1b67";

    public AuthenticationFilter() {
        super(Config.class);
    }

    @Override
    public GatewayFilter apply(Config config){
        return (exchange, chain) -> {

            // Allow OPTIONS preflight requests through without auth check
            if (exchange.getRequest().getMethod() == HttpMethod.OPTIONS) {
                return chain.filter(exchange);
            }

            if (!exchange.getRequest().getHeaders().containsKey(HttpHeaders.AUTHORIZATION)) {
                return onError(exchange, "Missing Authorization Header", HttpStatus.UNAUTHORIZED);
            }

            String authHeader = exchange.getRequest().getHeaders().getFirst(HttpHeaders.AUTHORIZATION);
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                return onError(exchange, "Invalid Authorization Header Format", HttpStatus.UNAUTHORIZED);
            }

            String token = authHeader.substring(7);

            try {
                Key key = Keys.hmacShaKeyFor(SECRET_KEY.getBytes(StandardCharsets.UTF_8));

                Claims claims = Jwts.parserBuilder()
                        .setSigningKey(key)
                        .build()
                        .parseClaimsJws(token)
                        .getBody();

                String username = claims.getSubject();
                String role = claims.get("role", String.class);
                Long userId = claims.get("userId", Long.class);

                // --- Business Logic Validation ---
                if (username == null || username.trim().isEmpty()) {
                    throw new AuthTokenValidationException("JWT Payload is missing the 'subject' (username).");
                }
                if (role == null || role.trim().isEmpty()) {
                    throw new AuthTokenValidationException("JWT Payload is missing the 'role' claim.");
                }

                logger.debug("Authenticated user: {} [{}] userId: {}", username, role, userId);

                var modifiedRequest = exchange.getRequest().mutate()
                        .header("X-LOGGED-IN-USER", username)
                        .header("X-USER-ROLE", role)
                        .header("X-USER-ID", userId != null ? String.valueOf(userId) : "")
                        .build();

                var modifiedExchange = exchange.mutate()
                        .request(modifiedRequest)
                        .build();

                return chain.filter(modifiedExchange);

            } catch (AuthTokenValidationException e) {
                logger.warn("Business security alert: {}", e.getMessage());
                return onError(exchange, e.getMessage(), HttpStatus.FORBIDDEN);

            } catch (io.jsonwebtoken.ExpiredJwtException e) {
                logger.warn("Token expired for user: {}", e.getClaims().getSubject());
                return onError(exchange, "Token has expired. Please log in again.", HttpStatus.UNAUTHORIZED);

            } catch (io.jsonwebtoken.security.SignatureException e) {
                logger.error("JWT signature mismatch - possible token tampering");
                return onError(exchange, "Invalid Token", HttpStatus.UNAUTHORIZED);

            } catch (io.jsonwebtoken.MalformedJwtException e) {
                logger.warn("Malformed JWT received");
                return onError(exchange, "Invalid Token", HttpStatus.UNAUTHORIZED);

            } catch (Exception e) {
                logger.error("Token validation failure: {}", e.getMessage());
                return onError(exchange, "Invalid Token", HttpStatus.UNAUTHORIZED);
            }
        };
    }

    private Mono<Void> onError(ServerWebExchange exchange, String err, HttpStatus status) {
        logger.warn("Security error [{}]: {}", status, err);
        exchange.getResponse().setStatusCode(status);
        return exchange.getResponse().setComplete();
    }

    public static class Config {}
}