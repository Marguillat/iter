-- Digital Product Passport schema: each passport is stored as one JSONB document.

SELECT 'CREATE DATABASE db-iter-open'
WHERE NOT EXISTS (
    SELECT 1 FROM pg_database WHERE datname = 'db-iter-open'
)\gexec

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'reading_user') THEN
        CREATE ROLE reading_user LOGIN PASSWORD 'reading_pass';
    END IF;
END
$$;

GRANT CONNECT ON DATABASE db-iter-open TO reading_user;

\c db-iter-open

CREATE SCHEMA IF NOT EXISTS dpp;
SET search_path TO dpp;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS passports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    passport_data JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT passports_data_object CHECK (jsonb_typeof(passport_data) = 'object'),
    CONSTRAINT passports_data_id CHECK (jsonb_typeof(passport_data->'passportId') = 'string'),
    CONSTRAINT passports_data_product CHECK (jsonb_typeof(passport_data->'product') = 'object')
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_passports_passport_id
    ON passports ((passport_data->>'passportId'));

CREATE INDEX IF NOT EXISTS idx_passports_gtin
    ON passports ((passport_data #>> '{product,gtin}'));

CREATE INDEX IF NOT EXISTS idx_passports_gtin_serial
    ON passports (
        (passport_data #>> '{product,gtin}'),
        (passport_data #>> '{product,serialNumber}')
    );

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_passports_updated_at ON passports;
CREATE TRIGGER trg_passports_updated_at
    BEFORE UPDATE ON passports
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();

GRANT USAGE ON SCHEMA dpp TO reading_user;
GRANT SELECT ON ALL TABLES IN SCHEMA dpp TO reading_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA dpp GRANT SELECT ON TABLES TO reading_user;

-- Patagonia Better Sweater Jacket example passport.
INSERT INTO passports (id, passport_data)
VALUES (
    'f47ac10b-58cc-4372-a567-0e02b2c3d479'::UUID,
    $passport$
    {
        "passportId": "https://verisav.fr/data/dpp-examples/patagonia-jacket#passport",
        "passportType": "digital_product_passport",
        "schemaContext": "EU DPP-inspired textile passport",
        "access": {
            "public": true,
            "professional": true,
            "authority": false
        },
        "product": {
            "name": "Patagonia Better Sweater Jacket",
            "title": {
                "en": "Patagonia Better Sweater Jacket - Digital Product Passport",
                "fr": "Veste Patagonia Better Sweater - Passeport Produit Numérique"
            },
            "description": {
                "en": "Patagonia Better Sweater fleece jacket made from recycled polyester",
                "fr": "Veste en polaire Patagonia Better Sweater en polyester recyclé"
            },
            "brand": "Patagonia",
            "sku": "25515-MEN-M",
            "gtin": "884993074531",
            "digitalLink": "https://www.patagonia.com/01/884993074531/21/PAT-2025-BSW-1234",
            "granularityLevel": "serial",
            "serialNumber": "PAT-2025-BSW-1234",
            "color": "Black",
            "size": "M"
        },
        "identifiers": {
            "gtin": "884993074531",
            "sku": "25515-MEN-M",
            "serialNumber": "PAT-2025-BSW-1234",
            "digitalLink": "https://www.patagonia.com/01/884993074531/21/PAT-2025-BSW-1234",
            "carrier": {
                "type": "uri/qr",
                "resolvedUrl": "https://www.patagonia.com/01/884993074531/21/PAT-2025-BSW-1234"
            }
        },
        "manufacturing": {
            "date": "2025-08-20",
            "location": "Ventura, California, USA",
            "manufacturer": {
                "name": "Patagonia, Inc.",
                "url": "https://www.patagonia.com",
                "gln": "8849930745310",
                "address": {
                    "locality": "Ventura",
                    "region": "California",
                    "country": "US"
                }
            }
        },
        "commercial": {
            "retailer": {
                "name": "Patagonia Store Paris",
                "url": "https://www.patagonia.com/stores/paris",
                "gln": "3012345678902"
            },
            "purchaseDate": "2025-10-12",
            "purchasePrice": {
                "amount": 129.0,
                "currency": "EUR"
            },
            "warranty": {
                "type": "manufacturer",
                "status": "active",
                "startDate": "2025-10-12",
                "endDate": "2026-10-12",
                "durationMonths": 12
            }
        },
        "materialComposition": {
            "outer": [
                {
                    "material": "recycled polyester",
                    "sharePercent": 100,
                    "role": "fleece shell"
                }
            ],
            "claims": ["100% recycled polyester"],
            "substancesOfConcern": [],
            "recycledContent": {
                "totalSharePercent": 100,
                "method": "recycled polyester feedstock"
            }
        },
        "performance": {
            "intendedUse": "Everyday outerwear / fleece jacket",
            "careDurability": [
                "wash cold",
                "do not bleach",
                "tumble dry low",
                "do not iron"
            ],
            "repairability": {
                "status": "serviceable",
                "notes": "Repairs may be supported through brand repair and resale channels"
            }
        },
        "sustainability": {
            "recyclingInstructions": {
                "en": "Product made from 100% recycled polyester. Can be recycled through Patagonia Worn Wear program or textile recycling facilities.",
                "fr": "Produit fabriqué à partir de 100% polyester recyclé. Peut être recyclé via le programme Patagonia Worn Wear ou les installations de recyclage textile.",
                "url": "https://www.patagonia.com/worn-wear/"
            },
            "takeBack": {
                "available": true,
                "program": "Patagonia Worn Wear"
            },
            "endOfLife": {
                "preferredRoute": "reuse or take-back",
                "secondaryRoute": "textile recycling"
            }
        },
        "care": {
            "document": {
                "name": {
                    "en": "Care Instructions",
                    "fr": "Instructions d'entretien"
                },
                "description": {
                    "en": "Washing and care instructions for the Better Sweater jacket",
                    "fr": "Instructions de lavage et d'entretien pour la veste Better Sweater"
                },
                "url": "https://www.patagonia.com/care-instructions/better-sweater"
            }
        },
        "lifecycle": {
            "stageName": "usage",
            "stageDate": "2025-10-12",
            "statusHistory": [
                {
                    "status": "manufactured",
                    "date": "2025-08-20"
                },
                {
                    "status": "sold",
                    "date": "2025-10-12"
                },
                {
                    "status": "under_warranty",
                    "date": "2025-10-12"
                }
            ]
        },
        "status": {
            "productStatus": "sous_garantie",
            "date": "2025-10-12"
        },
        "consumer": {
            "name": "Sophie Leroy",
            "email": "sophie.leroy@example.com"
        },
        "documentation": {
            "publicDocuments": [
                {
                    "type": "care",
                    "url": "https://www.patagonia.com/care-instructions/better-sweater"
                },
                {
                    "type": "recycling",
                    "url": "https://www.patagonia.com/worn-wear/"
                }
            ]
        },
        "links": {
            "self": "/api/dpp/patagonia-jacket",
            "jsonld": "/api/dpp/patagonia-jacket?format=jsonld",
            "ttl": "/api/dpp/patagonia-jacket?format=ttl",
            "public": "/api/dpp/patagonia-jacket?scope=public",
            "oauth": "https://api.verisav.fr/oauth/token"
        }
    }
    $passport$::jsonb
);
