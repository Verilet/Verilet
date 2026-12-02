---
Test Plan & Report

Product: Verilet

Team: Verilet

11/25/26
---

## Sprint 2:

- User Story 3: As a student, I want to paste a listing link so that I don't have to spend time typing out information by hand.

        System Test:

        Scenario 1 (Pass): A missing, empty, or non-HTTP/HTTPS url in the request body is rejected with HTTP 400 and error message "Invalid listing URL".

        Scenario 2 (Pass): HTML containing Schema.org JSON-LD returns HTTP 200 with extracted title, rent, address, description, and photos.

        Scenario 3 (Pass): HTML lacking JSON-LD but containing OpenGraph tags returns HTTP 200 with title, description, and photos populated from og:* tags (rent and address set to null).

        Scenario 4 (Pass): An external request that times out or returns an HTTP error code (403, 404, 500) returns HTTP 200 with { "success": false, "data": null, "message": "Failed to scrape listing details" }.

        Scenario 5 (Pass): The server process does not terminate, throw unhandled promise rejections, or fail subsequent requests after a failed or timed-out scrape.

        Scenario 6 (Pass): A Craigslist HTML fixture with a .price tag (e.g. $2,800) returns the numeric rent (2800).

        Scenario 7 (Pass): A Craigslist HTML fixture with #titletextonly and #postingbody extracts the listing title and description without boilerplate disclaimers.

        Scenario 8 (Pass): A Craigslist HTML fixture with #thumbs extracts image URLs into the photos array.

        Scenario 9 (Pass): A Craigslist HTML fixture missing custom DOM selectors seamlessly falls back to Schema.org JSON-LD or OpenGraph metadata without error.

        Scenario 10 (Pass): A URL on an unsupported domain (e.g. Zillow or generic page) bypasses the dedicated Craigslist parser and successfully extracts metadata via the generic fallback pipeline.

        Unit Tests:
            Found in server\tests path in Main Repository

## Sprint 3

- User story 18: As a student, I want the system to alert me if the lister asks for high-risk payment methods so that I don't send money through unsafe methods.

        System Test:

        Scenario 1 (Pass): A description mentioning Bitcoin, BTC, Ethereum, or USDT returns an UNTRACEABLE_PAYMENT violation with severity critical.

        Scenario 2 (Pass): A description mentioning Western Union, MoneyGram, or a wire transfer returns a violation.

        Scenario 3 (Pass): A description mentioning Apple, Steam, or Vanilla Visa gift cards returns a violation.

        Scenario 4 (Pass): The violation's evidence contains the matched text, and matching works in any letter case.

        Scenario 5 (Pass): A description matching two categories returns two violations.

        Scenario 6 (Pass): Empty or null input returns [], and a clean post-lease payment description returns [].

        Scenario 7 (Pass): "Send the Zelle holding fee before tour" returns an ADVANCE_FEE_DEPOSIT violation.

        Scenario 8 (Pass): A P2P app and a deposit term more than 80 characters apart return [].

        Scenario 9 (Pass): "Rent can be paid by Zelle after the lease is signed" returns [].

        Scenario 10 (Pass): The explanation says legitimate landlords do not require non-refundable funds before viewing.

        Scenario 11 (Pass): A payment methods array containing crypto and gift_card returns two violations.

        Scenario 12 (Pass): ['check', 'bank_transfer'] and [] return [].

        Unit Tests:
            Found in server\tests path in Main Repository

- User story 19: As a student, I want to be told if the listing is greatly below the average rental price so that I don't fall for a listing that's too good to be true.

        System Tests:

        Scenario 1 (Pass): SCRUM-19-T-1 flags a shared room under 50% of its baseline

        Scenario 2 (Pass): SCRUM-19-T-1 flags a single room under 50% of its baseline

        Scenario 3 (Pass): SCRUM-19-T-1 flags a 1BR under 50% of its baseline

        Scenario 4 (Pass): SCRUM-19-T-1 passes a 2BR at a normal price

        Scenario 5 (Pass): SCRUM-19-T-1 passes rent at exactly 50% of the baseline

        Scenario 6 (Pass): SCRUM-19-T-1 falls back to the county-wide average when no ZIP baseline exists

        Scenario 7 (Pass): SCRUM-19-T-1 returns not_evaluated when no baseline exists

        Scenario 8 (Pass): SCRUM-19-T-1 rejects invalid input

        Scenario 9 (Pass): SCRUM-19-T-1 uses San Jose data for a San Jose ZIP

        Scenario 10 (Pass): SCRUM-19-T-1 uses the given region when there is no ZIP

        Scenario 11 (Pass): SCRUM-19-T-1 looks up studio, 3BR and 4BR listings by their own room type

        Scenario 12 (Pass): SCRUM-19-T-3 [Criterion 1] returns averagePrice when RENT_DB_NAME is unset — passes an empty env object and calls getRentDbName() with no arguments; asserts averagePrice both times.

        Scenario 13 (Pass): SCRUM-19-T-3 [Criterion 2] returns averagePrice when RENT_DB_NAME is empty or whitespace — '' and ' '; asserts averagePrice.

        Scenario 14 (Pass): SCRUM-19-T-3 [Criterion 3] returns the trimmed database name from RENT_DB_NAME — test_dataBase with and without surrounding spaces; asserts test_dataBase.

        Scenario 15 (Pass): SCRUM-19-T-3 [Criterion 4] throws for a RENT_DB_NAME that is not a valid database name — names with a dot, space, null byte, slash, backslash, double quote, $, tab, newline, and 64 characters; asserts each throws an error naming RENT_DB_NAME.

        Scenario 16 (Pass): SCRUM-19-T-3 [Criterion 5] connects the rent models to the database named in RENT_DB_NAME — stubs RENT_DB_NAME=test_dataBase and imports the model fresh; asserts both models use test_dataBase and keep their collection names.

        Scenario 17 (Pass): SCRUM-19-T-3 [Criterion 6] connects the rent models to averagePrice when RENT_DB_NAME is unset — unsets RENT_DB_NAME and imports the model fresh; asserts both models use averagePrice.

        Unit Tests:
            Found in server\tests path in Main Repository

- User Story 20: As a student renter, I want to confirm that a property really exists and is a genuine residential home, so that I don't waste time or deposit money on scams.

        System tests:

        Scenario 1 (Pass): SCRUM-20-T-1 returns compliant when a parcel is found — mocks a successful ArcGIS parcel response, asserts status "compliant", flag null, message "Address verified in county parcel records", and verifies parcel APN, use code, use description, and address fields are extracted.

        Scenario 2 (Pass): SCRUM-20-T-1 removes apartment numbers, SCRUM-20-T-1 removes hash unit identifiers, and SCRUM-20-T-1 normalizes whitespace and capitalization — evaluates apartment-designated, hash-designated, and irregularly formatted addresses, asserting normalization produces a parcel-searchable base address.

        Scenario 3 (Pass): SCRUM-20-T-1 returns warning when no parcel is found — mocks an ArcGIS response containing zero matching features, asserts status "warning", flag "UNVERIFIED_ADDRESS", and parcel null.

        Scenario 4 (Pass): SCRUM-20-T-1 returns skipped when input is undefined, SCRUM-20-T-1 returns skipped when address is null, SCRUM-20-T-1 returns skipped when address is empty, and SCRUM-20-T-1 returns skipped when address is whitespace only — evaluates missing and blank address inputs, asserts status "skipped", flag null, and message "Address not specified; check skipped".

        Scenario 5 (Pass): SCRUM-20-T-1 returns skipped when GIS service returns an HTTP error and SCRUM-20-T-1 returns skipped when GIS service throws an error — mocks HTTP failures and network/timeout failures, asserts status "skipped", flag "GIS_SERVICE_UNAVAILABLE", and parcel null.

        Scenario 6 (Pass): SCRUM-20-T-1 rejects invalid address input values and SCRUM-20-T-1 schema rejects non-string address values — evaluates invalid address types such as numeric values, asserts { success: false, error: "Invalid address input value" } without throwing unhandled exceptions.

        Scenario 7 (Pass): A residential use code (single residence, condo, duplex, or multi-family units) returns status "compliant" with zero red flags and category "residential".

        Scenario 8 (Pass): A commercial, retail, office, or municipal use code returns status "violation" and triggers flag NON_RESIDENTIAL_LAND_USE.

        Scenario 9 (Pass): A vacant lot, unbuilt parcel, or common area use code returns status "warning" and triggers flag VACANT_OR_UNBUILT_PARCEL.

        Scenario 10 (Pass): Missing, null, undefined, empty, or whitespace-only use-code or description inputs return status "skipped" without throwing errors or generating false-positive flags. If the use code is unrecognized but the description matches a recognized land-use category, the service uses the description to determine the classification. If neither the code nor description can be classified, it returns status "skipped".

        Scenario 11 (Pass): The Zod input schema accepts valid string and null land-use values and rejects non-string data types. Invalid inputs return { success: false, error: "Invalid land use input values" } without crashing the server process.

        Unit Tests:
            Found in server\tests in Main Repository

- User Story 21: As a student, I want illegal deposits and excessive fees automatically flagged, so that I can avoid predatory rental scams.

        System Tests:

        Scenario 1 (Pass): A security deposit less than or equal to 1 month's rent returns status: "compliant" with zero red flags and confirms AB 12 compliance.

        Scenario 2 (Pass): A security deposit greater than 1x rent and less than or equal to 2x rent returns status: "warning" and triggers flag EXCEEDS_STANDARD_DEPOSIT_CAP.

        Scenario 3 (Pass): A security deposit exceeding 2x rent returns status: "violation" and triggers flag ILLEGAL_SECURITY_DEPOSIT.

        Scenario 4 (Pass): Missing, null, or undefined deposit or rent inputs return status: "skipped" without throwing errors or generating false positive flags.

        Scenario 5 (Pass): Negative numeric values or non-numeric types are rejected with { success: false } and a descriptive error message without crashing the server process.

        Scenario 6 (Pass): An application fee less than or equal to the default $65 cap (including $0) returns status: "compliant" with zero red flags and confirms statutory compliance.

        Scenario 7 (Pass): An application fee strictly exceeding the default $65 cap returns status: "violation" and triggers flag EXCESSIVE_APPLICATION_FEE.

        Scenario 8 (Pass): Missing, null, or undefined applicationFee inputs return status: "skipped" without throwing errors or generating false positive flags.

        Scenario 9 (Pass): An application fee of exact boundary value $65 passes as compliant.

        Scenario 10 (Pass): A custom future statutory cap passed via options (e.g. $70) is respected, so a fee above $65 but within the custom cap returns status: "compliant", while a fee above the custom cap returns status: "violation".

        Scenario 11 (Pass): Negative numeric values or non-numeric types are rejected with { success: false } and a descriptive error message without crashing the server process.

        Unit Tests:
            Found in server\tests in Main Repository

- User Story 48: As a student, I want a short explanation of how Verilet works, so I know what to enter and what my result means.

  System Tests:

  Scenario 1 (Pass): Logged out, / shows the landing page with the <h1> "Check a rental listing before you pay" and no form.

        Scenario 2 (Pass): The header has the logo and a "How it works" link, and no separate About link.

        Scenario 3 (Pass): /check shows the form for logged-out users.

        Scenario 4 (Pass): Both "Check a listing" links on the landing page have href="/check".

        Scenario 5 (Pass): The "See how it works" link has href="/how-it-works".

        Scenario 6 (Pass): The page contains the four <h2> sections listed in Specs, and the four checks.

        Scenario 7 (Pass): The example result shows HIGH RISK, 82, and the three reasons, and is labelled as an example.

        Scenario 8 (Pass): The page never states that a listing is "safe" and always includes the "not a guarantee" note.

        Scenario 9 (Pass): Wording for steps, checks, legend and Q&A is exported from client/src/content/guide.ts.

        Scenario 10 (Pass): An unknown path shows "Page not found" with a link home, an unknown scan id shows "We couldn't find that scan", and /scans
        redirects to / when logged out.

        Scenario 11 (Pass): Sections start hidden with data-shown="false" and become data-shown="true" when they scroll into view.

        Scenario 12 (Pass): When the steps scroll into view, each step becomes data-active="true" in order, on a set schedule.

        Scenario 13 (Pass): Without IntersectionObserver, or with reduced motion, every section has data-shown="true" and no step is active.

        Scenario 14 (Pass): A plain click on a landing "Check a listing" link plays the car drive-through, stays on the page until it ends, and then opens /check with the "Listing link" box focused and the fade overlay removed when it ends.

        Scenario 15 (Pass): Choosing a check shows its reason, hides the other reasons, and highlights only the matching part of the example listing.

        Scenario 16 (Pass): The results page details panel shows the four legend labels with their meanings, and the landing page does not.

        Scenario 17 (Pass): With scroll animation the example score starts at 0 and counts up when it comes into view; without it the score shows 82.

        Scenario 18 (Pass): Following a link to another page scrolls to the top, and the initial page load does not.

        Scenario 19 (Pass): /how-it-works shows the <h1> and an ordered list with exactly six stops in the specified order.

        Scenario 20 (Pass): Each stop has a label, an <h2> title, a "what we do" sentence, and a "Why it matters" note taken from GUIDE.

        Scenario 21 (Pass): The logged-out header "How it works" is a link to /how-it-works and is aria-current="page" on that page.

        Scenario 22 (Pass): The car is present, and scrolling moves it and changes which stop has data-active="true".

        Scenario 23 (Pass): With reduced motion on, no stop has data-active="true" after scrolling and the car does not move.
        Scenario 24 (Pass): The house and car graphics are aria-hidden.

        Scenario 25 (Pass): The closing link has href="/check".

        Scenario 26 (Pass): Removing the scroll listener on unmount leaves no listener behind.

        Scenario 27 (Pass): Crossing a stop plays a drive over several frames that ends exactly on that stop and then stops requesting frames.

        Scenario 28 (Pass): The drive takes the same number of frames however far past the stop the page was scrolled, and scrolling during a drive does not change the car's path.

        Scenario 29 (Pass): The car does not move when no stop is crossed, including a small scroll back.

        Scenario 30 (Pass): A stop becomes data-active="true" only when the car reaches it; after a long scroll the car makes one continuous drive past each stop in order, and a new destination mid-drive changes course without a jump; scrolling up drives it back.
        Scenario 31 (Pass): The status bar shows the label and status of the active stop, and stops behind the car are data-passed="true".

        Scenario 32 (Pass): With reduced motion on, the status bar is not shown and no stop is data-passed="true".

        Scenario 33 (Pass): Unmounting during the car's animation cancels the pending frame.

        Scenario 34 (Pass): A plain click on the closing link fades the page and stays on it until the fade ends; /check then opens with the car overlay, the "Listing link" box focused, and the car's body animating to that box's position and size; the overlay is removed when the morph ends.

        Scenario 35 (Pass): With reduced motion on, or on a modified click, the transition does not play.

        Scenario 36 (Pass): /how-it-works shows the <h1> and an ordered list with exactly six stops in the specified order.

        Scenario 37 (Pass): Each stop has a label, an <h2> title, a "what we do" sentence, and a "Why it matters" note taken from GUIDE.

        Scenario 38 (Pass): The logged-out header "How it works" is a link to /how-it-works and is aria-current="page" on that page.

        Scenario 39 (Pass): The car is present, and scrolling moves it and changes which stop has data-active="true".

        Scenario 40 (Pass): With reduced motion on, no stop has data-active="true" after scrolling and the car does not move.

        Scenario 41 (Pass): The house and car graphics are aria-hidden.

        Scenario 42 (Pass): The closing link has href="/check".

        Scenario 43 (Pass): Removing the scroll listener on unmount leaves no listener behind.

        Scenario 44 (Pass): Crossing a stop plays a drive over several frames that ends exactly on that stop and then stops requesting frames.

        Scenario 45 (Pass): The drive takes the same number of frames however far past the stop the page was scrolled, and scrolling during a drive does not change the car's path.

        Scenario 46 (Pass): The car does not move when no stop is crossed, including a small scroll back.

        Scenario 47 (Pass): A stop becomes data-active="true" only when the car reaches it; after a long scroll the car makes one continuous drive past each stop in order, and a new destination mid-drive changes course without a jump; scrolling up drives it back.

        Scenario 48 (Pass): The status bar shows the label and status of the active stop, and stops behind the car are data-passed="true".

        Scenario 49 (Pass): With reduced motion on, the status bar is not shown and no stop is data-passed="true".

        Scenario 50 (Pass): Unmounting during the car's animation cancels the pending frame.

        Scenario 51 (Pass): A plain click on the closing link fades the page and stays on it until the fade ends; /check then opens with the car overlay, the "Listing link" box focused, and the car's body animating to that box's position and size; the overlay is removed when the morph ends.

        Scenario 52 (Pass): With reduced motion on, or on a modified click, the transition does not play.

        Unit Tests:
            Found in server\tests in Main Repository

## Sprint 4:

- User Story 16: As a student, I want to know if the provided contact information is suspicious.

        System Tests:

        Scenario 1 (Pass): The AreaCodeModel enforces a required, unique, uppercase two-letter state code and a required array of valid three-digit area codes. Missing area-code arrays and invalid area-code entries fail schema validation.

        Scenario 2 (Pass): Running the area code seed script populates the MongoDB areaCodes database's stateAreaCodes collection with California area codes, including 831 and regional Bay Area codes, and mappings for common comparison states.

        Scenario 3 (Pass): A California phone number with a local or regional area code, such as 831, 408, or 650, returns status: "compliant" and flag: null.

        Scenario 4 (Pass): A commercial toll-free phone number beginning with 800, 888, 877, 866, 855, 844, or 833 returns status: "compliant" and flag: null without querying MongoDB.

        Scenario 5 (Pass): A phone number with an out-of-state area code, such as 305, 212, 512, or 206, returns status: "warning" and flag: "NON_LOCAL_AREA_CODE" when evaluated against California.

        Scenario 6 (Pass): Phone number normalization correctly handles formatted inputs such as (831) 555-0199, +1 831 555 0199, and 831.555.0199.

        Scenario 7 (Pass): Missing phone inputs (undefined, null, or an empty string) return status: "skipped" and flag: null. Inputs that cannot be normalized to exactly 10 digits also return status: "skipped" and flag: null.

        Scenario 8 (Pass): Non-string inputs, including numbers, booleans, and objects, return { success: false, error: "Invalid phone input parameter" } without crashing the process.

        Scenario 9 (Pass): Missing state mappings and MongoDB query failures return a failure envelope without producing unhandled exceptions.

        Scenario 10 (Pass): The target state is normalized to uppercase before the database query, and California (CA) is used as the default target state when no target state is supplied.

        Scenario 11 (Pass): An international phone number provided with a leading + and a non-U.S. country calling code returns status "warning" and flag "INTERNATIONAL_PHONE_NUMBER". The number is not evaluated against the U.S. state area-code mappings.

        Scenario 12 (Pass): A description containing at least seven decoded phone digits, at least two spelled-out number words, and a majority of digits contributed by spelled-out number words, such as eight three one five five five zero one nine nine, returns status violation and flag OBFUSCATED_CONTACT, with the matched snippet provided as evidence.

        Scenario 13 (Pass): A description containing a sequence of spelled-out and numeric digits separated by spaces or punctuation, such as eight three one - five five five - 0199, returns status violation and flag OBFUSCATED_CONTACT when the sequence meets the detection threshold.

        Scenario 14 (Pass): A description containing compound number words, such as eight thirty one, five fifty five, or sequences connected by "and" (including "thirty and one"), returns status violation when the decoded sequence meets the detection threshold.

        Scenario 15 (Pass): A description containing leetspeak character substitutions in a phone-shaped pattern, such as 831-555-O199 or 83I-555-0199, returns status violation and flag OBFUSCATED_CONTACT.

        Scenario 16 (Pass): Natural descriptive prose containing number words, such as two bedrooms in three weeks or five minutes walk to campus, returns status compliant and flag null.

        Scenario 17 (Pass): A numeric phone number followed by a single unrelated number word, such as "Call 831-555-0199, one of our agents will help", does not trigger an obfuscation violation.

        Scenario 18 (Pass): A date followed by a single unrelated number word, such as "Available 12/01/2025, one bedroom left", does not trigger an obfuscation violation.

        Scenario 19 (Pass): extractPhoneFromDescription(description) extracts the first standard numeric 10-digit phone number candidate from description text, including commonly formatted phone numbers, or returns null when no qualifying phone number is found.

        Scenario 20 (Pass): Missing descriptions (undefined, null, empty strings, or whitespace-only strings) return status skipped and flag null.

        Scenario 21 (Pass): Non-string inputs, including numbers, booleans, and objects, return { success: false, error: 'Invalid description input parameter' } without crashing the process.

        Scenario 22 (Pass): The service supports at least four distinct obfuscated scam description samples and correctly identifies their disguised phone-number patterns.

        Scenario 23 (Pass): The service does not flag at least three distinct clean descriptive prose samples and correctly handles the date and numeric-phone false-positive examples.

        Unit Tests:
            Found in server\tests in Main Repository

- User Story 17: As a student renter, I want to verify that a rental company or property management agency is an officially registered business, so that I don't send money or personal details to a fake entity.

        System Test:

        Scenario 1 (Pass): A successful 200 response with matching company data returns { success: true, data: company }.

        Scenario 2 (Pass): A successful 200 response with an empty companies list returns { success: true, data: null }.

        Scenario 3 (Pass): Invalid or blank query strings return { success: true, data: null } without calling fetch.

        Scenario 4 (Pass): Duplicate calls for the same normalized name return the cached result and only trigger fetch once.

        Scenario 5 (Pass): Missing OPENCORPORATES_API_KEY returns { success: true, data: null, error: 'API_KEY_MISSING' } without dispatching an HTTP request.

        Scenario 6 (Pass): Requests are sent to the OpenCorporates search endpoint with jurisdiction_code=us_ca, the API token, the URL-encoded query, and a 5000ms timeout signal.

        Scenario 7 (Pass): HTTP 429 rate limit responses return { success: false, data: null, error: 'RATE_LIMITED' }.

        Scenario 8 (Pass): Timeouts and other failures abort cleanly, never throw, and are not cached. Each returns { success: false, data: null, error } where error is one of: 'TIMEOUT' (requests longer than 5000ms), 'UNAUTHORIZED' (401/403), 'NOT_FOUND' (404), 'UPSTREAM_ERROR' (other non-2xx, such as 500 or 503), 'INVALID_RESPONSE' (200 with a malformed body), or 'NETWORK_ERROR' (any other failure).

        Unit Tests:
        Found in server\tests path in Main Repository

- User Story 24: As a student, I want to share the result of my scan with others, so the people I plan to rent with can see the score and why the listing was flagged.

        System Test:

        Scenario 1 (Pass): sharePathFor(scan) returns a path that starts with /shared/ and uses only URL-safe characters, and readSharedScan on its data gives back the shareable fields with the same values.

        Scenario 2 (Pass): The data in the link never contains the scan's contact phone, landlord name, description, photos or ID.

        Scenario 3 (Pass): Opening /shared/<data> while signed out shows the listing summary, the rating chip and headline, the score out of 100, every check's title, detail and status, and the day it was checked, with a "Check this listing yourself" link that opens /check with the listing link filled in.

        Scenario 4 (Pass): The shared page shows the "Someone shared this result" note, has no Share button and no link to My scans, and shows the same result when signed in.

        Scenario 5 (Pass): A link whose data isn't URL-safe base64, isn't JSON, or doesn't match the schema (for example a score of 150 or a javascript: listing link) shows "This share link doesn't work" and no result, without crashing.

        Scenario 6 (Pass): With navigator.share, pressing Share on the results page opens the share sheet with the title "Verilet result", the one-line summary, and a link whose path opens the same result through readSharedScan, and the button reads "Shared".

        Scenario 7 (Pass): Closing the share sheet leaves the button reading "Share result", announces nothing, and copies nothing.

        Scenario 8 (Pass): Without navigator.share, pressing Share copies the summary and the share link on its own line, and the button reads "Copied".

        Scenario 9 (Pass): If sharing and copying both fail, the button reads "Couldn't share", and the page doesn't crash.

        Scenario 10 (Pass): On My scans, a row's Share button shares that row's scan, reads the status, and the live region announces it with the listing's title; the status is gone after two seconds.

        Unit Tests:
        Found in server\tests path in Main Repository

- User Story 64: As a student, I want to know if the housing is being listed elsewhere

        System Test:

        Scenario 1 (Pass): An address that appears on a site that is not blocked returns that listing in matches with its URL, site name, title, and matchedBy: ['address'].

        Scenario 2 (Pass): When the address search finds 5 or more qualifying listings, the first 5 are returned and the photo search is not run.

        Scenario 3 (Pass): When the address search finds fewer than 5, the photo search runs on at most the first 5 photos and adds its matches until there are 5. A listing found by both searches appears once with matchedBy: ['address', 'photo'].

        Scenario 4 (Pass): When both searches together find fewer than 5 listings, all of them are returned (0 to 4) without an error.

        Scenario 5 (Pass): Craigslist, Pinterest, image-host, and non-Marketplace Facebook results are never returned from either search; results from any other site, including unknown sites, are kept.

        Scenario 6 (Pass): The listing's own URL (excludeUrl) is never returned, even with a different query string or trailing slash.

        Scenario 7 (Pass): An address-only listing runs only the address search, a photo-only listing runs only the photo search, and input with no address and no photos, or a photo that isn't a URL, is rejected.

        Scenario 8 (Pass): If a search fails or takes longer than 5 seconds, it is named in failedSources, the other search still runs when allowed, and the function does not throw.

        Scenario 9 (Pass): A search result that is missing its URL is skipped without failing the search, and HTML tags are removed from result titles.

        Scenario 10 (Pass): When the listing's rent is at least 15% below the reference rent and there is no contact match, the result is violation with flag DUPLICATE_LISTING_MISMATCH. A gap of exactly 15% is flagged, a gap of 14% is not, and a listing rent higher than the reference is never flagged.

        Scenario 11 (Pass): Copies with an MLS number are the reference when present; otherwise trusted listing sites are the reference; open-site copies are never the reference, even when their rent is lower than the listing's.

        Scenario 12 (Pass): The reference rent is the median of the reference copies' rents, using the lowest rent of a range, and copies with a different bedroom count or a for_sale, sold, or off_market type are left out of the comparison.

        Scenario 13 (Pass): When the listing and the reference copies have phones, a listing phone that matches none of them is reported in the message as a contact mismatch but is not flagged (compliant, flag: null) unless the rent is also 15% or more below the reference, and the same phone written in a different format is not a mismatch.

        Scenario 14 (Pass): When the listing or the reference copies have no phone, emails are compared instead: a different address on a different domain or on a free email domain is reported as a mismatch (not flagged on its own), and a different address on the same company domain is not a mismatch.

        Scenario 15 (Pass): When the listing's phone or email matches a reference copy, the result is compliant with flag: null even if the rent is 15% or more below the reference; it is also compliant when no contact can be compared and the rent agrees.

        Scenario 16 (Pass): The result is skipped with flag: null and a reason-specific message when no copies were found, when the copy search failed, when only open-site copies were found, or when no copy is comparable.

        Scenario 17 (Pass): checkListingCopies scrapes every match with Firecrawl JSON extraction in parallel; a scrape that fails, times out after 15 seconds, or returns malformed data is left out without stopping the others, a field in an unexpected form (a reversed rent range, a numeric bedroom count, an unknown listing type) is cleaned up instead of dropping the copy, and the function does not throw.

        Scenario 18 (Pass): Input with a non-positive rent, an unknown bedroom value, or an invalid email is rejected with a ZodError and makes no network call.

        Unit Tests:
            Found in server\tests path in Main Repository

- User Story 69: As a student, I want to save the results of my scans to look at later

        System Test:

        Scenario 1 (Pass): A request to any /api/scans route without a signed-in user answers HTTP 401 with { "success": false, "error": "Log in to continue." }.

        Scenario 2 (Pass): With CLERK_SECRET_KEY or CLERK_PUBLISHABLE_KEY missing, blank or the wrong kind of key, /api/scans answers HTTP 503 with the error envelope instead of crashing.

        Scenario 3 (Pass): POST /api/scans with a valid body saves the scan under the signed-in user's ID and answers HTTP 201 with the saved scan, including id and createdAt and leaving out userId. Any listing /api/evaluate accepts can be saved, including one with a null score and SKIPPED checks.

        Scenario 4 (Pass): POST /api/scans with a missing, invalid or unknown field answers HTTP 400 with details naming the field, and saves nothing.

        Scenario 5 (Pass): GET /api/scans returns only the signed-in user's scans, newest first, and at most 100 of them.

        Scenario 6 (Pass): GET /api/scans/:id returns a scan to its owner, and answers HTTP 404 for another user's scan, an unknown ID or a malformed ID.

        Scenario 7 (Pass): DELETE /api/scans/:id removes the owner's scan, and answers HTTP 404 for another user's scan or an unknown ID without deleting anything.

        Scenario 8 (Pass): When the database fails, POST /api/scans and GET /api/scans answer HTTP 500 with the error envelope instead of crashing.

        Unit Tests:
        Found in server\tests path in Main Repository

- User Story 70: As a student, I want to see a risk rating of the listing I care about.

        System Test:

        Scenario 1 (Pass): POST /api/evaluate accepts a valid listing payload and returns HTTP 200 with standard envelope { success: true, data: { rawChecks } } containing keyed results for all 9 checkers.

        Scenario 2 (Pass): Malformed payloads (e.g., negative rent, invalid URL, or invalid bedroom category) return HTTP 400 with { success: false, error: 'Validation failed' } and detailed validation issues.

        Scenario 3 (Pass): All 9 worker functions are dispatched concurrently via Promise.allSettled() rather than sequentially.

        Scenario 4 (Pass): If one or more workers throw an unhandled exception or reject, the endpoint still returns HTTP 200, isolating the failure and marking those individual checks with fallback { status: 'skipped', flag: null, error: 'WORKER_FAILED' }.

        Scenario 5 (Pass): If a worker hangs or exceeds the 5,000ms timeout, the check safely returns fallback { status: 'skipped', flag: null, error: 'WORKER_FAILED' } without delaying other checks or failing the HTTP request.

        Scenario 6 (Pass): A listing with multiple high-severity violations (e.g. untraceable cryptocurrency payment and rent < 50% baseline) accumulates points correctly and caps at a maximum score of 100 with rating HIGH.

        Scenario 7 (Pass): A listing with compliant checks and no violations receives a composite score between 0 and 39 with rating LOW.

        Scenario 8 (Pass): A listing with moderate risk violations (e.g. out-of-state area code and non-compliant security deposit between 1x and 2x rent) calculates a composite score between 40 and 69 with rating MEDIUM.

        Scenario 9 (Pass): Checks with status SKIPPED, OK, or UNKNOWN (including worker failure fallbacks) strictly contribute 0 points to the composite score.

        Scenario 10 (Pass): When fewer than 3 checks have sufficient evaluable data (including the all-skipped edge case), the engine returns score: null, rating INSUFFICIENT_DATA, and a summary explaining that at least 3 checks are required.

        Scenario 11 (Pass): When 3 or more checks are evaluated without violations, a numeric score of 0 and rating LOW are returned rather than INSUFFICIENT_DATA.

        Scenario 12 (Pass): Each check in the returned checks array includes valid id, title, status (FLAG | UNKNOWN | OK | SKIPPED), scoreImpact, detail, and optional evidence.

        Unit Tests:
        Found in server\tests path in Main Repository
