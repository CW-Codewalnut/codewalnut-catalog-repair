package com.codewalnut.catalog;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
@RestController
@RequestMapping("/api/products")
public class CatalogController {
    private final CatalogService service;
    public CatalogController(CatalogService service) { this.service=service; }
    @GetMapping("/search")
    public SearchResponse search(@RequestParam(defaultValue="") String q,
                                 @RequestParam(defaultValue="") String category,
                                 @RequestParam(defaultValue="0") int page,
                                 @RequestParam(defaultValue="20") int size) {
        return service.search(q,category,page,size);
    }
    public record VisibilityRequest(Boolean active) {}
    @PatchMapping("/{id}/visibility")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void visibility(@PathVariable String id, @RequestBody VisibilityRequest body) {
        if(body.active()==null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"active is required");
        service.setVisibility(id,body.active());
    }
}
