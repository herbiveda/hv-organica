#!/usr/bin/env sh
set -eu

required_files="
hverse/index.html
hverse/consciousness/index.html
hverse/spirituality/index.html
hverse/yoga/index.html
hverse/ayurveda/index.html
hverse/science/index.html
hverse/news/index.html
hverse/discoveries/index.html
hverse/who-are-we-beyond-the-mind-and-body/index.html
hverse/how-to-read-a-clinical-study/index.html
hverse/stillness-is-not-escape/index.html
hverse/ashwagandha-benefits-side-effects-questions/index.html
hverse/shallaki-boswellia-natures-ibuprofen/index.html
assets/css/hverse.css
assets/js/hverse.js
"

for file in $required_files; do
  if [ ! -s "$file" ]; then
    echo "::error::HVerse deployment guard: required file is missing or empty: $file"
    exit 1
  fi
done

grep -Fq 'href="/hverse/" class="navbar-link">HVerse</a>' index.html || {
  echo "::error::HVerse deployment guard: homepage navigation link is missing."
  exit 1
}

grep -Fq 'href="/hverse/" class="navbar-link">HVerse</a>' shop.html || {
  echo "::error::HVerse deployment guard: shop navigation link is missing."
  exit 1
}

grep -Fq 'href="/hverse/"' retreat.html || {
  echo "::error::HVerse deployment guard: retreat navigation link is missing."
  exit 1
}

grep -Fq 'https://herbiveda.com/hverse/' sitemap.xml || {
  echo "::error::HVerse deployment guard: HVerse URLs are missing from sitemap.xml."
  exit 1
}

grep -Fq 'https://herbiveda.com/hverse/' sitemap-pages.xml || {
  echo "::error::HVerse deployment guard: HVerse URLs are missing from sitemap-pages.xml."
  exit 1
}


grep -Fq 'href="/hverse/shallaki-boswellia-natures-ibuprofen/"' hverse/index.html || {
  echo "::error::HVerse deployment guard: Shallaki article is missing from the main editorial page."
  exit 1
}

grep -Fq 'data-featured-track' hverse/index.html || {
  echo "::error::HVerse deployment guard: Featured exploration carousel is missing."
  exit 1
}

grep -Fq 'href="mailto:healing@herbiveda.com"' hverse/index.html || {
  echo "::error::HVerse deployment guard: HVerse contact email is missing from the footer."
  exit 1
}

grep -Fq 'class="hv-newsletter"' hverse/index.html || {
  echo "::error::HVerse deployment guard: HVerse newsletter form is missing."
  exit 1
}

grep -Fq 'class="hv-article-layout"' hverse/shallaki-boswellia-natures-ibuprofen/index.html || {
  echo "::error::HVerse deployment guard: Shallaki editorial article layout is missing."
  exit 1
}

echo "HVerse deployment guard passed: editorial pages, article carousel, article layout, footer, shared navigation and sitemaps are present."
