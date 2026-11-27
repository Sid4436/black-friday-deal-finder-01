// Each store's own search page. A deal links to its product by searching that store for the exact
// product name, so the link lands on the store's listing even when its product id changes mid-sale.

const searchPages = {
  'Amazon': 'https://www.amazon.com/s?k=',
  'Walmart': 'https://www.walmart.com/search?q=',
  'Best Buy': 'https://www.bestbuy.com/site/searchpage.jsp?st=',
  'Target': 'https://www.target.com/s?searchTerm=',
  'Newegg': 'https://www.newegg.com/p/pl?d=',
  'B&H': 'https://www.bhphotovideo.com/c/search?q=',
  'Sephora': 'https://www.sephora.com/search?keyword=',
  'REI': 'https://www.rei.com/search?q=',
  'Dick’s': 'https://www.dickssportinggoods.com/search/SearchDisplay?searchTerm=',
  'Nike': 'https://www.nike.com/w?q=',
  'Oura': 'https://ouraring.com/',
  'Therabody': 'https://www.therabody.com/',
};

// Words that help a person reading the page but confuse a store's search box.
const tidy = (title) => title.replace(/\(([^)]*)\)/g, ' $1 ').replace(/[,/"·]/g, ' ').replace(/\s+/g, ' ').trim();

export function storeLink(deal) {
  const base = searchPages[deal.store];
  if (!base) return null;
  if (!base.endsWith('=')) return base;
  return base + encodeURIComponent(tidy(deal.title)).replace(/%20/g, '+');
}

export const storeNames = Object.keys(searchPages);
