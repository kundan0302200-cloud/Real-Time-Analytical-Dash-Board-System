package analytics_dashboard.services;

import java.util.Date;
import java.util.HashMap;
import java.util.Map;

import javax.crypto.SecretKey;

import org.springframework.stereotype.Service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

@Service
public class JwtService {

    // ==========================================
    // SECRET KEY
    // ==========================================

    public final String SECRETE_KEY =
            "REALTIMEANALYTICSDASHBOARDJWTSECRETKEY123456789";

    public final SecretKey key =
            Keys.hmacShaKeyFor(SECRETE_KEY.getBytes());


    // ==========================================
    // GENERATE JWT TOKEN
    // ==========================================

    public Object generateJWT(
            Object crid,
            Object email,
            Object role
    ) throws Exception {

        Map<String, Object> payload =
                new HashMap<>();

        payload.put("crid", crid);
        payload.put("email", email);
        payload.put("role", role);

        return Jwts.builder()
                .setClaims(payload)
                .setIssuedAt(new Date())
                .setExpiration( new Date(new Date().getTime() + 86400000))
                .signWith(key)
                .compact();
    }


   
    

    public Map<String, Object> validateJWT(String token) throws Exception {

    	Claims claims = Jwts.parserBuilder()

                .setSigningKey(key)

                .build()

                .parseClaimsJws(token)

                .getBody();

        Date expiration = claims.getExpiration();

        Map<String, Object> payload =
                new HashMap<>();

        if (expiration == null ||
                expiration.before(new Date())) {

            throw new Exception("Invalid Token!");
        }

        payload.put(
                "crid",
                claims.get("crid")
        );

        payload.put(
                "email",
                claims.get("email")
        );

        payload.put(
                "role",
                claims.get("role")
        );

        return payload;
    }
}
