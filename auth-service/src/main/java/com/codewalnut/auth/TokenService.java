package com.codewalnut.auth;
import java.time.Instant;
import java.util.List;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.stereotype.Service;
@Service
public class TokenService {
    private final JwtEncoder encoder;
    public TokenService(JwtEncoder encoder) { this.encoder = encoder; }
    public String issue(UserAccount account) {
        Instant now = Instant.now();
        var claims = JwtClaimsSet.builder().issuer("codewalnut-catalog").subject(account.username())
                .issuedAt(now).expiresAt(now.plusSeconds(1800)).claim("roles", List.of(account.role())).build();
        return encoder.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims)).getTokenValue();
    }
}
