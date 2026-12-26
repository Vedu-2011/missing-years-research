import type { MuseumSlug } from "@/lib/schema";

export interface Museum {
  slug: MuseumSlug;
  name: string;
  shortName: string;
  city: string;
  site: string;
  contactEmail: string | null; // published contact, see docs/ARCHITECTURE.md. null: I have not found one, so no email is offered
  contactSource: string; // page where that address is printed (or the museum's home page when there is none)
  dataSource: string; // the open data this site reads
}

export const MUSEUMS: readonly Museum[] = Object.freeze([
  {
    slug: "aic",
    name: "Art Institute of Chicago",
    shortName: "Art Institute",
    city: "Chicago",
    site: "https://www.artic.edu",
    contactEmail: "provenance@artic.edu",
    contactSource: "https://www.artic.edu/visit/contact",
    dataSource: "https://api.artic.edu/docs/",
  },
  {
    slug: "cma",
    name: "Cleveland Museum of Art",
    shortName: "Cleveland",
    city: "Cleveland",
    site: "https://www.clevelandart.org",
    contactEmail: "ProvenanceResearch@clevelandart.org",
    contactSource: "https://www.clevelandart.org/nazi-era-provenance",
    dataSource: "https://openaccess-api.clevelandart.org/",
  },
  {
    slug: "nga",
    name: "National Gallery of Art",
    shortName: "National Gallery",
    city: "Washington",
    site: "https://www.nga.gov",
    contactEmail: "curatorial-records@nga.gov",
    contactSource: "https://www.nga.gov/contact-us",
    dataSource: "https://github.com/NationalGalleryOfArt/opendata",
  },
  {
    slug: "rijks",
    name: "Rijksmuseum",
    shortName: "Rijksmuseum",
    city: "Amsterdam",
    site: "https://www.rijksmuseum.nl/en",
    contactEmail: null,
    contactSource: "https://www.rijksmuseum.nl/en",
    dataSource: "https://data.rijksmuseum.nl/",
  },
  {
    slug: "puam",
    name: "Princeton University Art Museum",
    shortName: "Princeton",
    city: "Princeton",
    site: "https://artmuseum.princeton.edu",
    contactEmail: null,
    contactSource: "https://artmuseum.princeton.edu",
    dataSource: "https://github.com/Princeton-University-Art-Museum/puam-api-docs",
  },
  {
    slug: "mia",
    name: "Minneapolis Institute of Art",
    shortName: "Mia",
    city: "Minneapolis",
    site: "https://new.artsmia.org",
    contactEmail: null,
    contactSource: "https://new.artsmia.org",
    dataSource: "https://github.com/artsmia/collection",
  },
]);

/** "A, B and C" from every museum in MUSEUMS, so text never lists fewer museums than the site has. */
export function museumNamesText(withThe = false): string {
  const names = MUSEUMS.map((m) => (withThe && !/^(The )/.test(m.name) ? `the ${m.name}` : m.name));
  return names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

export function getMuseum(slug: string): Museum | undefined {
  return MUSEUMS.find((m) => m.slug === slug);
}

/** Museums whose per-work web addresses the data lane could not check. The site shows the object number, not a link. */
export const UNVERIFIED_WORK_URLS: ReadonlySet<string> = new Set(["nga", "puam"]);
