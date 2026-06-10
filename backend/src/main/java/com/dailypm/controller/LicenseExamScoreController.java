package com.dailypm.controller;

import com.dailypm.dto.ApiResponse;
import com.dailypm.service.LicenseExamScoreService;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/license-exam")
public class LicenseExamScoreController {

    private final LicenseExamScoreService service;

    public LicenseExamScoreController(LicenseExamScoreService service) {
        this.service = service;
    }

    /** Upload image, save to disk, run OCR, return imagePath + parsed fields */
    @PostMapping("/upload-parse")
    public ResponseEntity<ApiResponse> uploadAndParse(@RequestParam("file") MultipartFile file) {
        try {
            if (file.isEmpty()) {
                return ResponseEntity.badRequest().body(ApiResponse.fail("请选择图片文件"));
            }
            String fname = file.getOriginalFilename() != null ? file.getOriginalFilename().toLowerCase() : "";
            if (!fname.matches(".*\\.(jpg|jpeg|png|bmp|gif|webp)$")) {
                return ResponseEntity.badRequest().body(ApiResponse.fail("仅支持图片格式 (jpg/jpeg/png/bmp/gif/webp)"));
            }

            String imagePath = service.saveImageTemp(file);
            File imageFile = Paths.get(service.getUploadDir(), imagePath).toFile();
            Map<String, String> ocrResult = service.ocrImage(imageFile);

            Map<String, Object> result = new HashMap<>();
            result.put("imagePath", imagePath);
            result.put("ocr", ocrResult);
            return ResponseEntity.ok(ApiResponse.ok(result));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail("上传失败: " + e.getMessage()));
        }
    }

    /** Save exam score record to database */
    @PostMapping("/records")
    public ResponseEntity<ApiResponse> save(@RequestBody Map<String, Object> body) {
        try {
            String examineeName = body.get("examineeName") != null ? body.get("examineeName").toString().trim() : "";
            if (examineeName.isEmpty()) {
                return ResponseEntity.badRequest().body(ApiResponse.fail("答题人姓名不能为空"));
            }
            long id = service.save(body);
            Map<String, Object> result = new HashMap<>();
            result.put("id", id);
            return ResponseEntity.ok(ApiResponse.ok(result, "保存成功"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail("保存失败: " + e.getMessage()));
        }
    }

    /** Get all exam score records */
    @GetMapping("/records")
    public ResponseEntity<ApiResponse> getAll() {
        try {
            return ResponseEntity.ok(ApiResponse.ok(service.getAll()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail(e.getMessage()));
        }
    }

    /** Delete record by ID */
    @DeleteMapping("/records/{id}")
    public ResponseEntity<ApiResponse> delete(@PathVariable long id) {
        try {
            service.delete(id);
            return ResponseEntity.ok(ApiResponse.ok(null, "删除成功"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.fail(e.getMessage()));
        }
    }

    /** Serve uploaded image: /api/license-exam/image/{yearMonth}/{filename} */
    @GetMapping("/image/{yearMonth}/{filename}")
    public ResponseEntity<Resource> serveImage(
            @PathVariable String yearMonth,
            @PathVariable String filename) {
        try {
            Path filePath = Paths.get(service.getUploadDir()).resolve(yearMonth).resolve(filename);
            Resource resource = new UrlResource(filePath.toUri());
            if (!resource.exists() || !resource.isReadable()) {
                return ResponseEntity.notFound().build();
            }
            String contentType = "image/jpeg";
            String lc = filename.toLowerCase();
            if (lc.endsWith(".png"))  contentType = "image/png";
            else if (lc.endsWith(".gif"))  contentType = "image/gif";
            else if (lc.endsWith(".webp")) contentType = "image/webp";
            else if (lc.endsWith(".bmp"))  contentType = "image/bmp";
            return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_TYPE, contentType)
                .header(HttpHeaders.CACHE_CONTROL, "max-age=86400")
                .body(resource);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }
}