package com.codewalnut.catalog;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
class SearchResponseTest {
    @Test void projectionContainsPublicFields() {
        var product=new Product("P1","Alpha","alpha","TOOLS",1250,true);
        var view=SearchResponse.ProductView.from(product);
        assertEquals("P1",view.id());
        assertEquals(1250,view.priceCents());
    }
}
