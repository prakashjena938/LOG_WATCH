package com.prakash.LogFetch.controller;

import com.prakash.LogFetch.dto.LogRequest;
import com.prakash.LogFetch.model.AnalysisResult;
import com.prakash.LogFetch.model.SavedConnection;
import com.prakash.LogFetch.model.UserPrincipal;
import com.prakash.LogFetch.model.UserRegistry;
import com.prakash.LogFetch.repo.LogRepo;
import com.prakash.LogFetch.repo.savedConnectionRepo;
import com.prakash.LogFetch.service.FetchLogs;
import com.prakash.LogFetch.service.LogAnalysis;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/log")
@RequiredArgsConstructor
public class FetchController {

    private final FetchLogs fetchLogs;
    private final LogAnalysis logAnalysis;
    private final LogRepo logRepo;
    private final savedConnectionRepo savedConnectionRepo;

    //get analysis
    @PostMapping("/analyse")
    public ResponseEntity<?> fetch(@RequestBody LogRequest request, Authentication authentication) {
        try {
            String rawLogs = fetchLogs.fetch(request);
            AnalysisResult result = logAnalysis.analysis(rawLogs, request);
            result.setRequestedBy(authentication.getName());
            logRepo.save(result);
            saveAsHistory(request,authentication);
            return ResponseEntity.ok(result);
        } catch (IllegalAccessException x) {
            return ResponseEntity.badRequest().body(x.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(500).body("SSH error: " + e.getMessage());
        }
    }

    //save the connection history
    private void saveAsHistory(LogRequest request, Authentication authentication) {
        UserRegistry owner = ((UserPrincipal) authentication.getPrincipal()).getUser();

        LocalDateTime now = LocalDateTime.now();

        String day   = now.format(DateTimeFormatter.ofPattern("EEE")).toLowerCase();
        String am_pm  = now.format(DateTimeFormatter.ofPattern("a")).substring(0, 1);
        String clock = now.format(DateTimeFormatter.ofPattern("hhmm"));

        String nickname = day + am_pm + clock;

        SavedConnection history = new SavedConnection();
        history.setOwner(owner);
        history.setNickname(nickname);
        history.setIp(request.getIp());
        history.setPort(request.getPort());
        history.setFilePath(request.getFilePath());
        history.setUserName(request.getUserName());
        history.setPassword(request.getPassword());
        history.setTime(now);

        savedConnectionRepo.save(history);
    }

    //history of saved connection
    @GetMapping("/history")
    public ResponseEntity<List<SavedConnection>> history(Authentication authentication) {
        UserRegistry owner = ((UserPrincipal) authentication.getPrincipal()).getUser();

        return ResponseEntity.ok(savedConnectionRepo.findByOwnerOrderByTimeDesc(owner));
    }

    //most recent analysis result history
    @GetMapping("/recent_Analysis")
    public ResponseEntity<?> show(Authentication authentication) {
        var log = logRepo.findTopByRequestedByOrderByIdDesc(authentication.getName());

        if (log.isPresent()) {
            return ResponseEntity.ok(log.get());
        }

        return ResponseEntity.status(404).body(Map.of(
                "message", "No analysis found. Call (POST /api/log/analyse) first."
        ));
    }

}
