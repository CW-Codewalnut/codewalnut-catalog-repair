package com.codewalnut.catalog;
import java.util.List;
public record SearchResponse(List<ProductView> items, int page, int size, long total, long totalPages) {
    public record ProductView(String id, String name, String category, long priceCents) {
        public static ProductView from(Product p) { return new ProductView(p.id(),p.name(),p.category(),p.priceCents()); }
    }
}
