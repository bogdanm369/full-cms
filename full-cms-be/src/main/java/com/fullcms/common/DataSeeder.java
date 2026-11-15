package com.fullcms.common;

import java.time.Instant;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

import com.fullcms.article.Article;
import com.fullcms.article.ArticleRepository;
import com.fullcms.article.ArticleStatus;
import com.fullcms.category.Category;
import com.fullcms.category.CategoryRepository;
import com.fullcms.page.CmsPage;
import com.fullcms.page.CmsPageRepository;

/**
 * Seeds demo content on first start so the public site and admin aren't empty.
 * Disable with SEED_ENABLED=false.
 */
@Component
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true", matchIfMissing = true)
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final CategoryRepository categories;
    private final ArticleRepository articles;
    private final CmsPageRepository pages;

    public DataSeeder(CategoryRepository categories, ArticleRepository articles, CmsPageRepository pages) {
        this.categories = categories;
        this.articles = articles;
        this.pages = pages;
    }

    @Override
    public void run(String... args) {
        if (categories.count() > 0 || articles.count() > 0 || pages.count() > 0) {
            return;
        }
        log.info("Seeding demo CMS content...");

        Category news = category("News", "news", "Company and product news");
        Category guides = category("Guides", "guides", "How-to guides and tutorials");
        categories.save(news);
        categories.save(guides);

        articles.save(article("Welcome to Full CMS", "welcome-to-full-cms", news,
            "Your new CMS is up and running.",
            """
            <h2>Welcome!</h2>
            <p>This is your first article, created automatically so the site isn't empty.</p>
            <ul>
              <li>Manage content in the <strong>admin app</strong> (http://localhost:3001)</li>
              <li>Browse the <strong>public site</strong> (http://localhost:3000)</li>
              <li>Users &amp; roles live in <strong>Keycloak</strong> (http://localhost:8080)</li>
            </ul>
            <p>Log in to the admin app as <code>admin</code> / <code>admin</code> and start writing.</p>
            """));

        articles.save(article("Writing with the rich text editor", "writing-with-the-rich-text-editor", guides,
            "Articles and pages are written in a WYSIWYG editor.",
            """
            <h2>Rich text editing</h2>
            <p>Article and page bodies are edited with a rich text editor in the admin app:</p>
            <ol>
              <li>Headings, <strong>bold</strong> and <em>italic</em> text</li>
              <li>Bullet and numbered lists</li>
              <li>Blockquotes, code blocks and links</li>
            </ol>
            <p>Edit this article in the admin app to try it out.</p>
            """));

        CmsPage about = new CmsPage();
        about.setTitle("About");
        about.setSlug("about");
        about.setSortOrder(1);
        about.setPublished(true);
        about.setShowInNav(true);
        about.setContent("""
            <h2>About this site</h2>
            <p>This site is powered by <strong>Full CMS</strong> — a modular CMS with a Spring Boot
            backend, React frontends and Keycloak authentication.</p>
            """);
        pages.save(about);

        CmsPage contact = new CmsPage();
        contact.setTitle("Contact");
        contact.setSlug("contact");
        contact.setSortOrder(2);
        contact.setPublished(true);
        contact.setShowInNav(true);
        contact.setContent("""
            <h2>Contact</h2>
            <p>Replace this with your own contact details in the admin app.</p>
            """);
        pages.save(contact);

        log.info("Demo content seeded.");
    }

    private static Category category(String name, String slug, String description) {
        Category c = new Category();
        c.setName(name);
        c.setSlug(slug);
        c.setDescription(description);
        return c;
    }

    private static Article article(String title, String slug, Category category,
                                   String excerpt, String content) {
        Article a = new Article();
        a.setTitle(title);
        a.setSlug(slug);
        a.setCategory(category);
        a.setExcerpt(excerpt);
        a.setContent(content);
        a.setStatus(ArticleStatus.PUBLISHED);
        a.setAuthorUsername("admin");
        a.setPublishedAt(Instant.now());
        return a;
    }
}
