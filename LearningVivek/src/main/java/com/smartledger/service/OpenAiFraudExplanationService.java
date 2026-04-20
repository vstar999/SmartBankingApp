package com.smartledger.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class OpenAiFraudExplanationService implements FraudExplanationService {

    private final RestTemplate restTemplate;
    private final String apiKey;
    private final String apiUrl;

    public OpenAiFraudExplanationService(
            RestTemplate restTemplate,
            @Value("${openai.api.key}") String apiKey,
            @Value("${openai.api.url}") String apiUrl
    ) {
        this.restTemplate = restTemplate;
        this.apiKey = apiKey;
        this.apiUrl = apiUrl;
    }

    @Override
    public String generateExplanation(Long accountId, BigDecimal amount, List<String> ruleNames) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(apiKey);

        Map<String, Object> body = new HashMap<>();
        body.put("model", "gpt-4o-mini");
        body.put("messages", List.of(
                Map.of("role", "system", "content", "You provide one-sentence fraud explanations."),
                Map.of(
                        "role",
                        "user",
                        "content",
                        "Account " + accountId + " with amount " + amount + " triggered rules " + ruleNames
                                + ". Return one short sentence."
                )
        ));
        body.put("temperature", 0.2);
        body.put("max_tokens", 60);

        try {
            HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);
            Map<?, ?> response = restTemplate.postForObject(apiUrl, request, Map.class);
            if (response == null) {
                return "Transaction pattern is unusual and requires review.";
            }
            Object choicesObj = response.get("choices");
            if (choicesObj instanceof List<?> choices && !choices.isEmpty()) {
                Object first = choices.get(0);
                if (first instanceof Map<?, ?> firstChoice) {
                    Object messageObj = firstChoice.get("message");
                    if (messageObj instanceof Map<?, ?> messageMap) {
                        Object content = messageMap.get("content");
                        if (content instanceof String contentText && !contentText.isBlank()) {
                            return contentText.trim();
                        }
                    }
                }
            }
            return "Transaction pattern is unusual and requires review.";
        } catch (Exception ex) {
            return "Transaction pattern is unusual and requires review.";
        }
    }
}
