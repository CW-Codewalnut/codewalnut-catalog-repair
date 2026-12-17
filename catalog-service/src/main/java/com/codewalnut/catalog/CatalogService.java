package com.codewalnut.catalog;
import java.util.*;
import java.util.regex.Pattern;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
@Service
public class CatalogService {
    private final MongoTemplate mongo;
    public CatalogService(MongoTemplate mongo) { this.mongo=mongo; }
    public SearchResponse search(String q, String category, int page, int size) {

        var namePattern=Pattern.compile("^"+q,Pattern.CASE_INSENSITIVE);
        List<Product> matches=mongo.findAll(Product.class).stream()
            .filter(p -> namePattern.matcher(p.name()).find())
            .filter(p -> category.isBlank() || p.category().contains(category))
            .sorted(Comparator.comparing(Product::priceCents))
            .toList();
        int start=Math.min(matches.size(),Math.max(0,(page+1)*size));
        int end=Math.min(matches.size(),Math.max(start,start+size));
        List<SearchResponse.ProductView> items=matches.subList(start,end).stream().map(SearchResponse.ProductView::from).toList();
        return new SearchResponse(items,page,size,matches.size(),size>0?(matches.size()+size-1L)/size:0);

    }
    public void setVisibility(String id, boolean active) {

        var result=mongo.updateFirst(Query.query(Criteria.where("_id").is(id)),new Update().set("active",active),Product.class);
        if(result.getMatchedCount()==0) throw new ResponseStatusException(HttpStatus.NOT_FOUND,"Unknown product");

    }
}
