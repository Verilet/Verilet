---
Test Plan & Report

Product: Verilet

Team: Verilet

11/25/26
---

## Sprint 2:

- User Story 3: As a student, I want to paste a listing link so that I don't have to spend time typing out information by hand.

        System Tests:
        Scenario 1: User pastes an invalid listing link (Pass)
        Actions: 1. Open Verilet and go to /check; leave Listing link empty, or paste
           listing URL = not-a-url, or ftp://bad, or http://localhost:5000/internal
           and click "Autofill"
        Expected: 2. User should see "Enter the listing link." for an empty link, "Enter a full link that starts
           with http:// or https://." for not-a-url or ftp://bad, and "Server error. Please try again." for the
           localhost link, which the server refuses to read. No form fields are filled.

        Scenario 2: User autofills a listing whose page has Schema.org listing data (Pass)
        Actions: 1. Open Verilet and go to /check; paste a listing URL whose page lists the rent, address,
           and description in Schema.org data (for example a 2BR apartment at 456 High St, Santa Cruz, CA
           for $2,800) and click "Autofill"
        Expected: 2. User should see "Details filled. Please review below." and Monthly rent = 2800,
           City or address = 456 High St, Santa Cruz, CA, and the listing title and description in
           Description and messages

        Scenario 3: User autofills a listing that only has social-media preview tags (Pass)
        Actions: 1. Open Verilet and go to /check; paste a listing URL from a page that has a title, description,
           and image preview but no rent or address (for example a "Studio on Mission St" marketplace post)
           and click "Autofill"
        Expected: 2. User should see Description and messages filled with "Studio on Mission St" and
           "Charming private studio with utilities included."; Monthly rent and City or address stay empty
           for the user to type in

        Scenario 4: User autofills a listing whose site can't be read (Pass)
        Actions: 1. Open Verilet and go to /check; paste a listing URL whose site is too slow, blocks the
           request (HTTP 403), is missing (HTTP 404), or is a video file instead of a web page
           (for example https://example.com/huge-video.mp4) and click "Autofill"
        Expected: 2. User should see "Couldn't read link. Please enter details below." and no fields filled

        Scenario 5: User autofills again after a failed autofill (Pass)
        Actions: 1. Open Verilet and go to /check; paste a listing URL whose site can't be read and click
           "Autofill"; 2. replace it with a working listing URL and click "Autofill" again
        Expected: 3. User should see "Couldn't read link. Please enter details below." the first time, and the
           form filled from the second listing the second time; the site keeps working

        Scenario 6: User autofills the rent from a Craigslist listing (Pass)
        Actions: 1. Open Verilet and go to /check; paste
           listing URL = https://www.craigslist.org/view/d/santa-cruz-bedroom-white-quartz/7Du1S3o2eDu7xgGWuNrUiQ
           and click "Autofill"
        Expected: 2. User should see Monthly rent filled with the listing's price as a plain number
           (a price shown as $2,800 fills in 2800)

        Scenario 7: User autofills the title and description from a Craigslist listing (Pass)
        Actions: 1. Open Verilet and go to /check; paste a Craigslist listing URL and click "Autofill"
        Expected: 2. User should see Description and messages filled with the listing title followed by the
           posting text, without Craigslist's "QR Code Link to This Post" line

        Scenario 8: User autofills a Craigslist listing that has photos (Pass)
        Actions: 1. Open Verilet and go to /check; paste a Craigslist listing URL whose post has a photo
           gallery and click "Autofill"
        Expected: 2. Autofill succeeds and the server reads the full-size photo links from the gallery.

        Scenario 9: User autofills a Craigslist listing with an unusual page layout (Pass)
        Actions: 1. Open Verilet and go to /check; paste a Craigslist listing URL whose page is missing the
           usual Craigslist price and posting sections but has Schema.org data and click "Autofill"
        Expected: 2. User should see the form filled from the Schema.org data instead (for example
           Monthly rent = 3100 and City or address = 123 Ocean St, Santa Cruz, CA), with no error


        Scenario 10: User autofills a listing from a site other than Craigslist (Pass)
        Actions: 1. Open Verilet and go to /check; paste a Zillow or other non-Craigslist listing URL
           (for example https://www.zillow.com/homedetails/123456_zpid/) and click "Autofill"
        Expected: 2. User should see whatever that page shares filled in (for example Description and
           messages = "Modern Condo on Zillow" and "Stunning views and pool.")

        Unit Tests:
        Found in server/tests path in Main Branch
        Found in client/tests path in Main Branch

## Sprint 3

- User Story 18: As a student, I want the system to alert me if the lister asks for high-risk payment methods so that I don't send money through unsafe methods.

        System Tests:
        Setup for every scenario: Open Verilet and go to /check; fill in Monthly rent = 1500,
        Bedrooms = 1 bed, City or address = Santa Cruz, CA 95060, and How does the landlord ask
        for payment? = Check or money order, unless the scenario says otherwise. Results are under
        "More details" on the results page, in the "Payment Method Security" row.

        Scenario 1: User checks a listing that asks for cryptocurrency (Pass)
        Actions: 1. Paste Description and messages = "Please send your deposit via Ethereum to secure the
           property." and click "Check listing"
        Expected: 2. User should see Payment Method Security marked FLAG with "A cryptocurrency payment
           has been requested." and Evidence: Ethereum

        Scenario 2: User checks a listing that asks for a money transfer service (Pass)
        Actions: 1. Paste Description and messages = "The landlord is abroad and require payment via
           Western Union to secure the property." and click "Check listing"
        Expected: 2. User should see Payment Method Security marked FLAG with "A wire transfer payment has
           been requested." and Evidence: Western Union

        Scenario 3: User checks a listing that asks for gift cards (Pass)
        Actions: 1. Paste Description and messages = "To pay deposit for property, send codes of your Apple
           gift-cards." and click "Check listing"
        Expected: 2. User should see Payment Method Security marked FLAG with "A gift card payment has been
           requested." and Evidence: Apple gift-cards

        Scenario 4: User checks a description written in unusual letter case (Pass)
        Actions: 1. Paste Description and messages = "PAY WITH WESTERN UNION" and click "Check listing"
        Expected: 2. User should see the same wire transfer flag as Scenario 2, with Evidence showing the text
           exactly as written: WESTERN UNION

        Scenario 5: User checks a listing that asks for two kinds of risky payment (Pass)
        Actions: 1. Paste Description and messages = "Please send your deposit with USDT or wire transfer to
           secure the property." and click "Check listing"
        Expected: 2. User should see Payment Method Security marked FLAG with both the cryptocurrency and
           the wire transfer messages, and Evidence: USDT, wire transfer

        Scenario 6: User checks a listing with no risky payment (Pass)
        Actions: 1. Leave Description and messages empty and click "Check listing"; 2. go back, paste
           Description and messages = "After the lease is signed, rent will be paid by check." and click
           "Check listing"
        Expected: 3. Both times, user should see Payment Method Security marked OK with "No high-risk or
           untraceable payment demands detected."

        Scenario 7: User checks a listing that asks for a fee before the tour (Pass)
        Actions: 1. Paste Description and messages = "Prior to touring the property, send the Zelle holding
           fee" and click "Check listing"
        Expected: 2. User should see Payment Method Security marked FLAG with "An in advance deposit fee has
           been requested prior to tour." and Evidence: Zelle holding fee

        Scenario 8: User checks a listing that names a payment app and a deposit far apart (Pass)
        Actions: 1. Paste a description that mentions Venmo near the start and the word "deposit" more than
           80 characters later, in an unrelated sentence, and click "Check listing"
        Expected: 2. User should see Payment Method Security marked OK; the two words are too far apart to
           be one request

        Scenario 9: User checks a listing that accepts Zelle after the lease is signed (Pass)
        Actions: 1. Paste Description and messages = "Rent can be paid by Zelle after the lease is signed"
           and click "Check listing"
        Expected: 2. User should see Payment Method Security marked OK

        Scenario 10: User reads why an advance fee is risky (Pass)
        Actions: 1. Paste Description and messages = "Please send deposit via Zelle prior to viewing the
           property." and click "Check listing"
        Expected: 2. User should see Payment Method Security marked FLAG with "An in advance deposit fee has
           been requested prior to tour." The longer explanation (legitimate landlords do not ask for
           non-refundable money before a viewing) is returned by the server but not yet shown on the page.

        Scenario 11: User selects a risky payment method (Pass)
        Actions: 1. Set How does the landlord ask for payment? = Cryptocurrency and click "Check listing";
           2. go back, set it to Gift card and click "Check listing"
        Expected: 3. Both times, user should see Payment Method Security marked FLAG with a message that the
           cryptocurrency or gift card payment method has been requested

        Scenario 12: User selects a safe payment method (Pass)
        Actions: 1. Set How does the landlord ask for payment? = Check or money order and click
           "Check listing"; 2. go back, set it to Bank transfer or ACH and click "Check listing"
        Expected: 3. Both times, user should see Payment Method Security marked OK

        Unit Tests:
        Found in server/tests path in Main Branch

- User Story 19: As a student, I want to be told if the listing is greatly below the average rental price so that I don't fall for a listing that's too good to be true.

        System Tests:
        Setup for every scenario: Open Verilet and go to /check; set How does the landlord ask for
        payment? = Check or money order. Results are under "More details" on the results page, in the
        "Price Baseline Comparison" row. Each average below is an example; the real one comes from
        Verilet's rent database.

        Scenario 1: User checks a shared room priced far below average (Pass, unit test only)
        Actions: 1. Run the SCRUM-19-T-1 tests with rent = 400 for a shared room in ZIP 95060,
           where the average is $1,000
        Expected: 2. The listing is flagged as under 50% of the average.

        Scenario 2: User checks a single room priced far below average (Pass)
        Actions: 1. Fill in Monthly rent = 900, Bedrooms = Room, City or address = Santa Cruz, CA
           and click "Check listing"
        Expected: 2. User should see Price Baseline Comparison marked FLAG, explaining that $900 is under half
           the Santa Cruz County average for a single room (about $1,996) and that this price is suspicious

        Scenario 3: User checks a 1-bedroom priced far below average (Pass)
        Actions: 1. Fill in Monthly rent = 900, Bedrooms = 1 bed, City or address = Santa Cruz, CA 95060
           and click "Check listing"
        Expected: 2. User should see Price Baseline Comparison marked FLAG, with Evidence showing the rent as a
           percentage of the ZIP 95060 average (for example 37.5% of baseline when the average is $2,400)

        Scenario 4: User checks a 2-bedroom at a normal price (Pass)
        Actions: 1. Fill in Monthly rent = 4000, Bedrooms = 2 bed, City or address = Santa Cruz, CA 95001
           and click "Check listing"
        Expected: 2. User should see Price Baseline Comparison marked OK with "This is within the normal range."

        Scenario 5: User checks a rent at exactly half the average (Pass)
        Actions: 1. Fill in Monthly rent = 1200, Bedrooms = 1 bed, City or address = Santa Cruz, CA 95060
           (where the average is $2,400) and click "Check listing"
        Expected: 2. User should not see the "far below average" warning, because exactly 50% is not under
           half. The row is still marked FLAG with a smaller score, because the rent is under 75% of the average.

        Scenario 6: User checks a listing in a ZIP with no average of its own (Pass)
        Actions: 1. Fill in a rent, a bedroom count, and a Santa Cruz County address whose ZIP has no average
           for that bedroom count, and click "Check listing"
        Expected: 2. User should see Price Baseline Comparison compare the rent with the Santa Cruz County
           average instead of the ZIP average

        Scenario 7: User checks a listing outside the areas Verilet covers (Pass)
        Actions: 1. Fill in Monthly rent = 900, Bedrooms = 2 bed, City or address = Beverly Hills, CA 90210
           and click "Check listing"
        Expected: 2. User should see Price Baseline Comparison marked UNKNOWN with "No average rent is on file
           for a 2BR in this location, so the price was not checked."

        Scenario 8: User enters an invalid rent (Pass)
        Actions: 1. Fill in Monthly rent = -5 and click "Check listing"
        Expected: 2. User should see "Enter the rent as a number, like 1200." under Monthly rent, and the check
           does not run

        Scenario 9: User checks a listing in a San Jose ZIP (Pass)
        Actions: 1. Fill in Monthly rent = 1200, Bedrooms = 2 bed, City or address = Cupertino, CA 95014
           and click "Check listing"
        Expected: 2. User should see Price Baseline Comparison compare the rent with a San Jose area average
           (for example $3,000), not a Santa Cruz one

        Scenario 10: A region is given without a ZIP (Pass, unit test only)
        Actions: 1. Run the SCRUM-19-T-1 tests with rent = 1000 for a 1BR, region = san_jose, and no ZIP
        Expected: 2. The price checker uses San Jose averages.

        Scenario 11: User checks a studio, a 3-bedroom, and a 4-bedroom (Pass)
        Actions: 1. Fill in City or address = Santa Cruz, CA 95060 and check the listing three times with
           Bedrooms = Studio, 3 bed, and 4+ bed
        Expected: 2. Each time, user should see Price Baseline Comparison compare the rent with the average
           for that listing's own type (studio, 3BR, or 4BR)

        Scenario 12: Developer leaves RENT_DB_NAME unset (Pass)
        Actions: 1. Remove RENT_DB_NAME from server/.env, start the server, and check any listing
        Expected: 2. Price averages are read from the default averagePrice database

        Scenario 13: Developer sets RENT_DB_NAME to an empty value (Pass)
        Actions: 1. Set RENT_DB_NAME= (empty, or only spaces) in server/.env, start the server, and check any
           listing
        Expected: 2. Price averages are read from the default averagePrice database

        Scenario 14: Developer sets RENT_DB_NAME with extra spaces (Pass)
        Actions: 1. Set RENT_DB_NAME="  test_dataBase  " in server/.env and start the server
        Expected: 2. The spaces are ignored and the server uses the test_dataBase database

        Scenario 15: Developer sets an invalid RENT_DB_NAME (Pass)
        Actions: 1. Set RENT_DB_NAME to a name with a dot, space, slash, $, or quote (for example my.db), or
           one longer than 63 characters, in server/.env and start the server
        Expected: 2. The server stops with an error that names RENT_DB_NAME instead of using a bad database

        Scenario 16: Developer points Verilet at a named rent database (Pass)
        Actions: 1. Set RENT_DB_NAME=test_dataBase in server/.env, start the server, and check any listing
        Expected: 2. Both rent tables are read from test_dataBase, under their usual collection names

        Scenario 17: Developer uses the default rent database (Pass)
        Actions: 1. Leave RENT_DB_NAME unset, start the server, and check any listing
        Expected: 2. Both rent tables are read from the averagePrice database

        Unit Tests:
        Found in server/tests path in Main Branch

- User Story 20: As a student renter, I want to confirm that a property really exists and is a genuine residential home, so that I don't waste time or deposit money on scams.

        System Tests:
        Setup for every scenario: Open Verilet and go to /check; fill in Monthly rent = 1500,
        Bedrooms = 1 bed, and How does the landlord ask for payment? = Check or money order. Results are
        under "More details" on the results page, in the "County GIS Property Records" and "Zoning and
        Land Use Compliance" rows.

        Scenario 1: User checks a real Santa Cruz County address (Pass)
        Actions: 1. Fill in City or address = 530 High St, Santa Cruz, CA and click "Check listing"
        Expected: 2. User should see County GIS Property Records marked OK with "Address verified in county
           parcel records" and Evidence showing the parcel number (APN)

        Scenario 2: User enters an address with a unit number or odd formatting (Pass)
        Actions: 1. Fill in City or address = 530 High St Apt 4, then 530 High St #4, then
           "  530   HIGH st  ", and click "Check listing" each time
        Expected: 2. Each time, user should see the same result as Scenario 1; the unit number, extra spaces,
           and capitals don't stop the address from being found

        Scenario 3: User checks an address that doesn't exist (Pass)
        Actions: 1. Fill in City or address = 999 Fake Street, Santa Cruz, CA and click "Check listing"
        Expected: 2. User should see County GIS Property Records marked FLAG with "Address could not be
           verified in Santa Cruz County records", and Zoning and Land Use Compliance marked UNKNOWN because
           the address was not found

        Scenario 4: User doesn't give a street address (Pass)
        Actions: 1. Fill in City or address with only spaces and click "Check listing"
        Expected: 2. User should see "Enter a city or address." under the field, and the check does not run.
           (Through the API, a missing or blank address is skipped with "Address not specified; check skipped".)

        Scenario 5: County records service is down (Pass)
        Actions: 1. Check a listing at 530 High St, Santa Cruz, CA while the county GIS service is down or
           too slow to answer
        Expected: 2. User should see County GIS Property Records marked UNKNOWN with "County GIS service timed
           out or unavailable; check skipped", and Zoning and Land Use Compliance marked UNKNOWN; the rest of
           the result still loads

        Scenario 6: An address that isn't text is sent (Pass, unit test only)
        Actions: 1. Run the SCRUM-20-T-1 tests with address = 123 (a number, not text)
        Expected: 2. The check returns "Invalid address input value" without crashing.

        Scenario 7: User checks a home zoned as residential (Pass)
        Actions: 1. Fill in the address of a single home, condo, duplex, or apartment building in Santa Cruz
           County and click "Check listing"
        Expected: 2. User should see Zoning and Land Use Compliance marked OK with "Complies with lawful
           residential land use" and Evidence: Category: residential

        Scenario 8: User checks a business or government property (Pass)
        Actions: 1. Fill in the address of a store, office, or city building in Santa Cruz County and click
           "Check listing"
        Expected: 2. User should see Zoning and Land Use Compliance marked FLAG with "Property is designated for
           commercial or municipal use, not residential living"

        Scenario 9: User checks an empty lot (Pass)
        Actions: 1. Fill in the address of a vacant or unbuilt lot in Santa Cruz County and click
           "Check listing"
        Expected: 2. User should see Zoning and Land Use Compliance marked FLAG with "Property is classified as
           vacant land or unbuilt parcel"

        Scenario 10: County record has a missing or unknown land-use code (Pass)
        Actions: 1. Check a Santa Cruz County address whose parcel has no land-use code, or a code Verilet
           doesn't know (for example 999)
        Expected: 2. If the parcel's description still names a known type (for example "Residential Property"),
           user should see that result; if not, Zoning and Land Use Compliance is skipped with no false flag

        Scenario 11: Land-use data that isn't text is sent (Pass, unit test only)
        Actions: 1. Run the SCRUM-20-T-2 tests with useCode = 20 (a number, not text)
        Expected: 2. The check returns "Invalid land use input values" without crashing.

        Unit Tests:
        Found in server\tests in Main Branch

- User Story 21: As a student, I want illegal deposits and excessive fees automatically flagged, so that I can avoid predatory rental scams.

        System Tests:

        Scenario 1: Deposit within one month's rent
        Input: A security deposit less than or equal to 1 month's rent.
        Action: Student runs the check.
        Expected: Returns status: "compliant" with zero red flags and confirms AB 12 compliance. Result: Pass

        Scenario 2: Deposit between 1x and 2x rent
        Input: A security deposit greater than 1x rent and less than or equal to 2x rent.
        Action: Student runs the check.
        Expected: Returns status: "warning" and triggers flag EXCEEDS_STANDARD_DEPOSIT_CAP. Result: Pass

        Scenario 3: Deposit over 2x rent
        Input: A security deposit exceeding 2x rent.
        Action: Student runs the check.
        Expected: Returns status: "violation" and triggers flag ILLEGAL_SECURITY_DEPOSIT. Result: Pass

        Scenario 4: Missing deposit or rent
        Input: Missing, null, or undefined deposit or rent inputs.
        Action: Student runs the check.
        Expected: Returns status: "skipped" without throwing errors or generating false positive flags. Result: Pass

        Scenario 5: Invalid deposit or rent
        Input: Negative numeric values or non-numeric types.
        Action: Student runs the check.
        Expected: Rejected with { success: false } and a descriptive error message without crashing the server process. Result: Pass

        Scenario 6: Application fee within the cap
        Input: An application fee less than or equal to the default $65 cap (including $0).
        Action: Student runs the check.
        Expected: Returns status: "compliant" with zero red flags and confirms statutory compliance. Result: Pass

        Scenario 7: Application fee over the cap
        Input: An application fee strictly exceeding the default $65 cap.
        Action: Student runs the check.
        Expected: Returns status: "violation" and triggers flag EXCESSIVE_APPLICATION_FEE. Result: Pass

        Scenario 8: Missing application fee
        Input: Missing, null, or undefined applicationFee inputs.
        Action: Student runs the check.
        Expected: Returns status: "skipped" without throwing errors or generating false positive flags. Result: Pass

        Scenario 9: Application fee at the boundary
        Input: An application fee of exact boundary value $65.
        Action: Student runs the check.
        Expected: Passes as compliant. Result: Pass

        Scenario 10: Custom statutory cap
        Input: A custom future statutory cap passed via options (e.g. $70), with a fee above $65 but within the custom cap, and a fee above the custom cap.
        Action: Student runs the check.
        Expected: The custom cap is respected, so a fee above $65 but within the custom cap returns status: "compliant", while a fee above the custom cap returns status: "violation". Result: Pass

        Scenario 11: Invalid application fee
        Input: Negative numeric values or non-numeric types.
        Action: Student runs the check.
        Expected: Rejected with { success: false } and a descriptive error message without crashing the server process. Result: Pass

        Unit Tests:
        Found in server\tests in Main Branch

- User Story 48: As a student, I want a short explanation of how Verilet works, so I know what to enter and what my result means.

        System Tests:

        Scenario 1: Landing page (Pass)
         Actions: 1. As a student, I want to learn what Verilet does, so I open / while logged out
         Expected: 2. Verilet shows the heading "Check a rental listing before you pay" and no form

         Scenario 2: Header links (Pass)
         Actions: 1. As a student, I want simple navigation, so I look at Verilet's header
         Expected: 2. It has the logo and a "How it works" link, with no separate About link

         Scenario 3: Check page while logged out (Pass)
         Actions: 1. As a student, I want to check a listing without an account, so I open Verilet's /check page while logged out
         Expected: 2. The listing form appears

         Scenario 4: "Check a listing" links (Pass)
         Actions: 1. As a student, I want to start a check from the landing page, so I inspect Verilet's "Check a listing" links
         Expected: 2. Both point to /check

         Scenario 5: "See how it works" link (Pass)
         Actions: 1. As a student, I want more explanation, so I inspect Verilet's "See how it works" link
         Expected: 2. It points to /how-it-works

         Scenario 6: Landing page sections (Pass)
         Actions: 1. As a student, I want to know what Verilet checks, so I read through the landing page
         Expected: 2. It shows the four specified section headings and the four checks

         Scenario 7: Example result (Pass)
         Actions: 1. As a student, I want to see what a result looks like, so I view Verilet's example
         Expected: 2. It is labelled as an example and shows HIGH RISK, 82 and three reasons

         Scenario 8: No safety promise (Pass)
         Actions: 1. As a student, I want to understand Verilet's limits, so I read the landing page
         Expected: 2. It includes the "not a guarantee" note and never states that a listing is safe

         Scenario 9: Shared guide wording (Pass)
         Actions: 1. As a student, I want consistent explanations, so I compare Verilet's page with client/src/content/guide.ts
         Expected: 2. The steps, checks, legend and Q&A wording come from that file

         Scenario 10: Unavailable pages (Pass)
         Actions: 1. As a student, I want to know when a page is unavailable, so I open an unknown Verilet path, an unknown scan ID and /scans while logged out
         Expected: 2. Verilet shows "Page not found" with a home link, then "We couldn't find that scan", then redirects /scans to /

         Scenario 11: Sections appear on scroll (Pass)
         Actions: 1. As a student, I want content revealed as I read, so I scroll down Verilet's landing page
         Expected: 2. Each section changes from data-shown="false" to "true"

         Scenario 12: Steps light up in order (Pass)
         Actions: 1. As a student, I want to follow the process, so I scroll to Verilet's steps
         Expected: 2. Each step becomes active in order on the set schedule

         Scenario 13: Page without scroll animation (Pass)
         Actions: 1. As a student, I want all content without animation, so I open Verilet with reduced motion, then without IntersectionObserver
         Expected: 2. All sections are shown and no step is active

         Scenario 14: Car drive-through (Pass)
         Actions: 1. As a student, I want a smooth move to the form, so I click "Check a listing" on Verilet's landing page
         Expected: 2. The car animation finishes before /check opens, "Listing link" is focused and the overlay is removed after fading

         Scenario 15: Choose a check (Pass)
         Actions: 1. As a student, I want to understand a check, so I choose one on Verilet's landing page
         Expected: 2. Only its reason appears and only the matching part of the example is highlighted

         Scenario 16: Result legend (Pass)
         Actions: 1. As a student, I want to understand my result labels, so I open the details panel on a Verilet results page
         Expected: 2. It shows four labels and their meanings, which don't appear on the landing page

         Scenario 17: Example score (Pass)
         Actions: 1. As a student, I want a readable example score, so I view it in Verilet with and without scroll animation
         Expected: 2. With animation it counts up from 0 when visible. Without animation it shows 82

         Scenario 18: New page starts at the top (Pass)
         Actions: 1. As a student, I want to read a new page from the start, so I load Verilet and then follow a link
         Expected: 2. The initial load doesn't force a scroll, and the linked page scrolls to the top

               Scenario 19: Six stops (Pass)
         Actions: 1. As a student, I want to see the process, so I open Verilet's /how-it-works
         Expected: 2. It shows the main heading and six stops in the specified order

         Scenario 20: Stop explanations (Pass)
         Actions: 1. As a student, I want each stop explained, so I read Verilet's six stops
         Expected: 2. Each has a label, title, "what we do" sentence and "Why it matters" note

         Scenario 21: Current header link (Pass)
         Actions: 1. As a student, I want to know where I am, so I view Verilet's header on this page while logged out
         Expected: 2. "How it works" links to /how-it-works and has aria-current="page"

         Scenario 22: Car follows scrolling (Pass)
         Actions: 1. As a student, I want to follow my progress, so I scroll Verilet's How it works page
         Expected: 2. The car moves and the active stop changes

         Scenario 23: Reduced motion (Pass)
         Actions: 1. As a student who prefers less motion, I scroll Verilet with reduced motion on
         Expected: 2. The car doesn't move and no stop is active

         Scenario 24: Decorative graphics (Pass)
         Actions: 1. As a student using a screen reader, I want to skip decoration, so I inspect Verilet's house and car graphics
         Expected: 2. They are aria-hidden

         Scenario 25: Closing link (Pass)
         Actions: 1. As a student, I want to start a check after reading, so I inspect Verilet's closing link
         Expected: 2. It points to /check

         Scenario 26: Scroll listener cleanup (Pass)
         Actions: 1. As a student, I want no leftover page activity, so I leave Verilet's How it works page
         Expected: 2. The scroll listener is removed

         Scenario 27: Drive to a stop (Pass)
         Actions: 1. As a student, I want smooth movement, so I scroll Verilet past a stop
         Expected: 2. The car drives over several frames, ends exactly on the stop and stops requesting frames

         Scenario 28: Consistent drive (Pass)
         Actions: 1. As a student, I want predictable movement, so I scroll different distances past a Verilet stop and scroll again during the drive
         Expected: 2. The frame count and car path stay the same

         Scenario 29: No stop crossed (Pass)
         Actions: 1. As a student, I don't want unnecessary movement, so I scroll Verilet slightly without crossing a stop, including backward
         Expected: 2. The car doesn't move

         Scenario 30: Multiple stops and direction changes (Pass)
         Actions: 1. As a student, I want the car to track my place, so I scroll far down Verilet, change destination mid-drive and scroll up
         Expected: 2. The car passes stops in order without jumping, activates each only on arrival and drives back

         Scenario 31: Status bar (Pass)
         Actions: 1. As a student, I want to know the current step, so I scroll through Verilet's stops
         Expected: 2. The status bar shows the active label and status, and stops behind the car are marked passed

         Scenario 32: Reduced-motion status (Pass)
         Actions: 1. As a student who prefers less motion, I view Verilet with reduced motion on
         Expected: 2. There is no status bar or passed stop

         Scenario 33: Leave during animation (Pass)
         Actions: 1. As a student, I want to leave at any time, so I navigate away while Verilet's car is moving
         Expected: 2. The pending animation frame is cancelled

         Scenario 34: Car becomes the link box (Pass)
         Actions: 1. As a student, I want a smooth move to the form, so I click Verilet's closing link
         Expected: 2. The page fades before opening /check, the car morphs into the focused "Listing link" box and the overlay is removed

         Scenario 35: Skip the transition (Pass)
         Actions: 1. As a student, I want no unwanted animation, so I click Verilet's closing link with reduced motion, then use a modified click
         Expected: 2. The car transition doesn't play


        Unit Tests:
        Found in server\tests in Main Branch
        Found in client\tests in Main Branch

## Sprint 4:

- User Story 16: As a student, I want to know if the provided contact information is suspicious.

        System Tests:

        Scenario 1: Area code data is validated (Pass)
        Actions: 1. As a user, I want Verilet to reject bad area code data, so in Verilet's server/ folder I run the AreaCodeModel tests with a missing state, a missing area code array, a lowercase state and invalid entries
        Expected: 2. Missing or invalid values fail validation, the state is stored as a unique two-letter uppercase code, and only three-digit area codes are accepted

        Scenario 2: Area code data is seeded (Pass)
        Actions: 1. As a user, I want Verilet to have area codes to compare against, so I run Verilet's seed script and inspect stateAreaCodes in the areaCodes database
        Expected: 2. California includes 831 and regional Bay Area codes, and common comparison states are present

        Scenario 3: Local California number (Pass)
        Actions: 1. As a user, I want to confirm a local contact number, so I open Verilet, go to /check, set State to CA and check numbers with area codes 831, 408 and 650
        Expected: 2. Verilet returns status: "compliant" and flag: null

        Scenario 4: Toll-free number (Pass)
        Actions: 1. As a user, I want to check a toll-free contact number, so I use Verilet's /check page to check numbers beginning with 800, 888, 877, 866, 855, 844 and 833
        Expected: 2. Verilet returns status: "compliant" and flag: null without querying MongoDB

        Scenario 5: Out-of-state number (Pass)
        Actions: 1. As a user, I want to know if a number is non-local, so I use Verilet to check area codes 305, 212, 512 and 206 against CA
        Expected: 2. Verilet returns status: "warning" and flag: "NON_LOCAL_AREA_CODE"

        Scenario 6: Formatted number (Pass)
        Actions: 1. As a user, I want to paste a number in any common format, so I check (831) 555-0199, +1 831 555 0199 and 831.555.0199 in Verilet
        Expected: 2. Verilet normalizes and evaluates each correctly

        Scenario 7: Missing or invalid-length number (Pass)
        Actions: 1. As a user, I want Verilet to handle incomplete contact details, so I submit an empty phone field and then 555-0199, and run the undefined and null tests
        Expected: 2. Verilet returns status: "skipped" and flag: null

        Scenario 8: Non-string input (Pass)
        Actions: 1. As a user, I want Verilet to stay running when it receives bad data, so I run its tests with a number, boolean and object as the phone input
        Expected: 2. Verilet returns { success: false, error: "Invalid phone input parameter" } without crashing

        Scenario 9: Missing state mapping or database failure (Not verified)
        Actions: 1. As a user, I want Verilet to fail safely, so I check a number against an unseeded state such as OH, then check a California number while the test database query is forced to fail
        Expected: 2. Verilet returns a failure envelope with no unhandled exceptions

        Scenario 10: State normalization and default (Not verified)
        Actions: 1. As a user, I want Verilet to apply the right state, so I check an 831 number with State entered as "ca", then again with no state
        Expected: 2. Verilet queries using "CA" both times

        Scenario 11: International number (Pass)
        Actions: 1. As a user, I want to know if a contact number is international, so I check +44 20 7946 0958 and +61 2 9374 4000 in Verilet
        Expected: 2. Verilet returns status: "warning" and flag: "INTERNATIONAL_PHONE_NUMBER" without comparing against U.S. area codes

                Scenario 12: Spelled-out number (Pass)
        Actions: 1. As a user, I want to know if a listing hides a phone number in words, so I open Verilet, go to /check, enter "Text eight three one five five five zero one nine nine" as the description and click "Check"
        Expected: 2. Verilet returns status "violation" and flag OBFUSCATED_CONTACT, with the matched snippet as evidence

        Scenario 13: Mixed words and digits (Pass)
        Actions: 1. As a user, I want to catch a number that mixes words and digits, so I use Verilet to check "Call eight three one - five five five - 0199"
        Expected: 2. Verilet returns status "violation" and flag OBFUSCATED_CONTACT

        Scenario 14: Compound number words (Pass)
        Actions: 1. As a user, I want to catch a number written with compound words, so I use Verilet to check "eight thirty one, five fifty five, zero one nine nine" and "eight thirty and one, five fifty and five, zero one nine nine"
        Expected: 2. Verilet returns status "violation" for each

        Scenario 15: Leetspeak number (Pass)
        Actions: 1. As a user, I want to catch letters substituted for digits, so I use Verilet to check "831-555-O199" and "83I-555-0199"
        Expected: 2. Verilet returns status "violation" and flag OBFUSCATED_CONTACT for each

        Scenario 16: Natural prose (Pass)
        Actions: 1. As a user, I want normal listing descriptions to be left alone, so I use Verilet to check "two bedrooms in three weeks" and "five minutes walk to campus"
        Expected: 2. Verilet returns status "compliant" and flag: null

        Scenario 17: Numeric phone number followed by a number word (Pass)
        Actions: 1. As a user, I want an ordinary phone number not to be treated as disguised, so I use Verilet to check "Call 831-555-0199, one of our agents will help"
        Expected: 2. Verilet does not report an obfuscation violation

        Scenario 18: Date followed by a number word (Pass)
        Actions: 1. As a user, I want availability dates not to be mistaken for phone numbers, so I use Verilet to check "Available 12/01/2025, one bedroom left"
        Expected: 2. Verilet does not report an obfuscation violation

        Scenario 19: Phone number extraction (Pass)
        Actions: 1. As a user, I want Verilet to find the phone number in a description, so I run extractPhoneFromDescription tests with a plain 10-digit number, a formatted number and text with no number
        Expected: 2. Verilet returns the phone number candidate for the first two and null for the third

        Scenario 20: Missing description (Pass)
        Actions: 1. As a user, I want Verilet to handle a listing with no description, so I submit empty and whitespace-only descriptions and run the undefined and null tests
        Expected: 2. Verilet returns status "skipped" and flag: null

        Scenario 21: Non-string description (Pass)
        Actions: 1. As a user, I want Verilet to stay running when it receives bad data, so I run its tests with a number, boolean and object as the description
        Expected: 2. Verilet returns { success: false, error: 'Invalid description input parameter' } without crashing

        Scenario 22: Multiple scam samples (Pass)
        Actions: 1. As a user, I want Verilet to catch different disguise styles, so I check the spelled-out, mixed, compound and leetspeak samples from Scenarios 12–15
        Expected: 2. Verilet identifies the disguised phone number in all four

        Scenario 23: Multiple clean samples (Pass)
        Actions: 1. As a user, I want to trust that clean listings aren't flagged, so I use Verilet to check "two bedrooms in three weeks", "five minutes walk to campus", "one bathroom, two closets, quiet street" and the examples from Scenarios 17 and 18
        Expected: 2. Verilet flags none of them for obfuscation

                Unit Tests:
                Found in server\tests in Main Branch

- User Story 17: As a student renter, I want to verify that a rental company or property management agency is an officially registered business, so that I don't send money or personal details to a fake entity.

        System Tests:

        Scenario 1: Registered company is found (Pass)
        Actions: 1. As a student renter, I want to verify a rental company is registered, so I use Verilet to look up "Pacific Coast Rentals LLC" with a mocked 200 response containing a match, including a case where current_status is null or missing
        Expected: 2. Verilet returns { success: true, data: company } with the first match's name, company number, jurisdiction code and status unchanged, calling fetch once

        Scenario 2: No matching company (Pass)
        Actions: 1. As a student renter, I want to know when no registration is found, so I use Verilet to look up a name where the mocked 200 response has an empty companies list, or is missing results or companies
        Expected: 2. Verilet returns { success: true, data: null } without throwing

        Scenario 3: Invalid or blank company name (Pass)
        Actions: 1. As a student renter, I want Verilet to handle a missing company name, so I run its lookup with "", " ", 69, undefined, null and {}
        Expected: 2. Verilet returns { success: true, data: null } for each and never calls fetch

        Scenario 4: Repeat lookup uses the cache (Pass)
        Actions: 1. As a student renter, I want repeat checks to reuse earlier results, so I use Verilet to look up "Bay Area Student Housing Group" and then " bay area STUDENT housing group ". I also repeat an empty result, look up a different name, and repeat the first lookup after clearCompanyCache()
        Expected: 2. The two spellings return identical results with one fetch, and the empty result is also cached. A different name or a cleared cache triggers a new fetch

        Scenario 5: API key handling (Pass)
        Actions: 1. As a student renter, I want Verilet to tell me when it can't check a company, so I run a lookup with the API key unset and then empty. I also run it with both options.apiKey and the environment key set, then with only the environment key
        Expected: 2. With no key, Verilet returns { success: true, data: null, error: 'API_KEY_MISSING' } without calling fetch. options.apiKey is used when both are set; otherwise the environment key is used

        Scenario 6: Request is built correctly (Pass)
        Actions: 1. As a student renter, I want Verilet to search California business records, so I use it to look up "Smith & Sons Realty" and inspect the mocked request
        Expected: 2. The request goes to https://api.opencorporates.com/v0.4/companies/search with jurisdiction_code=us_ca, api_token, the name encoded as Smith%20%26%20Sons%20Realty and a 5000ms timeout signal

        Scenario 7: Rate limit reached (Pass)
        Actions: 1. As a student renter, I want to know when the search limit is reached, so I run a Verilet lookup with a mocked HTTP 429, then repeat it with a mocked 200
        Expected: 2. The first returns { success: false, data: null, error: 'RATE_LIMITED' }. The second fetches again and returns the company

        Scenario 8: Timeouts and other failures (Pass)
        Actions: 1. As a student renter, I want a failed check to be reported clearly, so I run Verilet lookups with a mocked TimeoutError, AbortError, HTTP 401, 403, 404, 500, 503, malformed 200 body and generic Error, repeating each with a mocked 200
        Expected: 2. Verilet returns { success: false, data: null, error } without throwing, with these codes:

        TimeoutError or AbortError: TIMEOUT
        401 or 403: UNAUTHORIZED
        404: NOT_FOUND
        500 or 503: UPSTREAM_ERROR
        Malformed 200: INVALID_RESPONSE
        Generic Error: NETWORK_ERROR

        Each repeat call fetches again, showing the failure wasn't cached.

        Unit Tests:
        Found in server/tests path in Main Branch

- User Story 24: As a student, I want to share the result of my scan with others, so the people I plan to rent with can see the score and why the listing was flagged.

        System Tests:

        Scenario 1: Share link keeps the result (Pass)
        Actions: 1. As a student, I want to share my scan result, so I run Verilet's sharePathFor(scan) on a scan whose location contains é and ·, then pass the part after /shared/ to readSharedScan
        Expected: 2. Verilet returns a URL-safe path matching ^/shared/[A-Za-z0-9_-]+$, and decoding it gives the same shareable values, including é and ·

        Scenario 2: Share link leaves out private details (Pass)
        Actions: 1. As a student, I want to share a result without exposing private details, so I create a Verilet share link and decode its data as JSON
        Expected: 2. The data has no contactPhone, landlord, description, photos or id keys, and the phone number, landlord name and description text appear nowhere in it

        Scenario 3: Signed-out visitor views a shared result (Pass)
        Actions: 1. As a student, I want my future roommates to see why a listing was flagged, so I open Verilet's /shared/<data> link while signed out, then click "Check this listing yourself"
        Expected: 2. Verilet shows the listing summary, rating chip and headline, score "82 / 100", every check's title, detail and status, and "Checked Nov 20, 2026". The link opens /check with the listing link filled in

        Scenario 4: Shared result is read-only (Pass)
        Actions: 1. As a student, I want others to view my result without access to my scans, so I open the Verilet share link signed out, then again with loggedIn turned on in the Preview bar
        Expected: 2. Both views show the same heading and score with the "Someone shared this result" note, and neither has a Share button or My scans link

        Scenario 5: Broken or tampered link (Pass)
        Actions: 1. As a student, I want to know when a shared link is invalid, so I open Verilet share links containing not base64!, base64 of {oops, a score of 150 and a javascript: listing link
        Expected: 2. readSharedScan returns null, and Verilet shows "This share link doesn't work" with no score and no crash

                Scenario 6: Share through the share sheet (Pass)
        Actions: 1. As a student, I want to send my result to others, so I open a Verilet results page where navigator.share is available and press "Share result"
        Expected: 2. Verilet opens the share sheet once with the title "Verilet result", the one-line summary and a link that readSharedScan decodes to the same result. The button reads "Shared"

        Scenario 7: Close the share sheet (Pass)
        Actions: 1. As a student, I want to cancel sharing, so I press "Share result" in Verilet and close the share sheet (mocked as an AbortError)
        Expected: 2. The button still reads "Share result", nothing is announced and nothing is copied

        Scenario 8: Copy when there is no share sheet (Pass)
        Actions: 1. As a student, I want to share even without a share sheet, so I open a Verilet results page without navigator.share and press "Share result"
        Expected: 2. Verilet copies the summary with the share link on a new line, and the button reads "Copied"

        Scenario 9: Sharing and copying both fail (Pass)
        Actions: 1. As a student, I want to know if my result couldn't be shared, so I press "Share result" in Verilet with navigator.share rejecting with a TypeError and writeText also rejecting
        Expected: 2. The button reads "Couldn't share", the result stays on screen and the page doesn't crash

        Scenario 10: Share from My scans (Pass)
        Actions: 1. As a student, I want to share a saved scan, so I go to /scans in Verilet, press "Share" on a scan's row and wait two seconds
        Expected: 2. Verilet shares that scan's link, the button reads "Shared" and the live region announces "Shared the result for <title>". After two seconds the status is gone and the button reads "Share" again

        Unit Tests:
        Found in server/tests path in Main Branch
        Found in client/tests path in Main Branch

- User Story 64: As a student, I want to know if the housing is being listed elsewhere.

        System Tests:

        Scenario 1: Listing found by address (Pass)
        Actions: 1. As a student, I want to know where else a home is listed, so I use Verilet's search with an address and no photos, with Firecrawl mocked to return one zillow.com result
        Expected: 2. Verilet returns one match with its URL, site zillow.com, title and matchedBy: ['address'], with failedSources: []

        Scenario 2: Address search finds enough listings (Pass)
        Actions: 1. As a student, I want a short list of copies, so I use Verilet to search a listing with photos where the address search finds 6 qualifying results
        Expected: 2. Verilet returns the first 5 in order and does not run the photo search

        Scenario 3: Photo search fills the list (Pass)
        Actions: 1. As a student, I want photos to help find more copies, so I use Verilet to search with 6 photos where the address search finds 2 results and the photo search finds 5, including one duplicate with a query string
        Expected: 2. Verilet searches only the first 5 photos and returns 5 matches. The duplicate appears once with matchedBy: ['address', 'photo']

        Scenario 4: Fewer than 5 listings (Pass)
        Actions: 1. As a student, I want to see whatever copies exist, so I run Verilet searches that find two different listings in total, then none
        Expected: 2. Verilet returns 2 matches, then matches: [] with failedSources: [], without errors

        Scenario 5: Blocked sites are removed (Pass)
        Actions: 1. As a student, I want only relevant results, so I use Verilet to search with mocked results from Craigslist, Pinterest, image hosts, Facebook groups, Facebook Marketplace, a blog, Trulia and property managers
        Expected: 2. Verilet drops Craigslist, Pinterest, image hosts and non-Marketplace Facebook pages, and keeps the others, including unknown sites

        Scenario 6: Listing being checked is excluded (Pass)
        Actions: 1. As a student, I don't want my own listing counted as a copy, so I use Verilet to search where results include excludeUrl with an added query string and trailing slash
        Expected: 2. Verilet returns only the other listing

        Scenario 7: Available input decides the search (Pass)
        Actions: 1. As a student, I want to search with whatever I have, so I give Verilet an address only, a photo only and a blank address with a photo, then no address or photos and an invalid photo URL
        Expected: 2. Verilet runs only the supported search for valid input. Invalid input is rejected with a ZodError and no network call

        Scenario 8: A search fails (Pass)
        Actions: 1. As a student, I want results even if one search fails, so I run Verilet with an address search returning 500, a photo search exceeding 5 seconds and a missing FIRECRAWL_API_KEY
        Expected: 2. Verilet names the failed source in failedSources, runs the other search when allowed and does not throw

        Scenario 9: Messy search results (Pass)
        Actions: 1. As a student, I want readable results, so I use Verilet with one result missing a URL and another titled <b>Ocean</b> St rentals
        Expected: 2. Verilet skips the first and shows the second as "Ocean St rentals"

        Scenario 10: Rent is much lower than the reference (Pass)
        Actions: 1. As a student, I want to spot suspiciously cheap listings, so I use Verilet to compare rents of $1700, $1720 and $2400 against a $2000 reference with no contact details
        Expected: 2. $1700 returns "violation" with DUPLICATE_LISTING_MISMATCH; $1720 and $2400 return "compliant"

        Scenario 11: Trusted copies are the reference (Pass)
        Actions: 1. As a student, I want comparisons against reliable copies, so I use Verilet to compare MLS, trusted-site and open-site copies
        Expected: 2. Verilet uses MLS copies first, then trusted sites, and never open sites. It skips when only open copies exist and marks scraped copies mls, portal or open

        Scenario 12: Median reference rent (Pass)
        Actions: 1. As a student, I want a fair comparison, so I use Verilet with copies at $1900, $2000 and $3000, a $2000–$3500 range, a 2-bedroom copy and a for-sale copy
        Expected: 2. The median is $2000, the range counts as $2000, and the 2-bedroom and for-sale copies are ignored for a 1-bedroom listing

        Scenario 13: Phone does not match (Pass)
        Actions: 1. As a student, I want to know if the phone differs from other copies, so I use Verilet to compare different and differently formatted phone numbers, then a different phone with $1700 rent against $2000
        Expected: 2. A different phone alone is reported but stays "compliant". Formatting differences are not mismatches. With the lower rent, the result is "violation" and mentions both

        Scenario 14: Email comparison (Pass)
        Actions: 1. As a student, I want emails compared when phones are unavailable, so I use Verilet to compare different-domain, same-company-domain and different Gmail addresses
        Expected: 2. Different-domain and Gmail addresses are reported as mismatches without a flag. The same company domain is not a mismatch

        Scenario 15: Contact matches or rent agrees (Pass)
        Actions: 1. As a student, I want legitimate copies not to be flagged, so I use Verilet with a matching phone or company email domain, including 20% lower rent, and with matching rent and no contacts
        Expected: 2. Verilet returns "compliant" with flag: null, and mentions the lower rent in the matching-phone case

        Scenario 16: Copies cannot be compared (Pass)
        Actions: 1. As a student, I want to know why a comparison wasn't possible, so I run Verilet with a failed search, no copies, only open copies and only copies with a different bedroom count
        Expected: 2. Each returns "skipped", flag: null and its own reason

        Scenario 17: Copy scraping fails (Pass)
        Actions: 1. As a student, I want one bad page not to stop my check, so I run Verilet with a 500 response, a 15-second timeout, a valid copy, malformed data and a missing API key
        Expected: 2. Verilet scrapes matches in parallel, leaves out failed or malformed copies and cleans unexpected fields. Without a key it returns "skipped" without calling Firecrawl. Nothing throws

        Scenario 18: Invalid listing input (Pass)
        Actions: 1. As a student, I want bad input rejected, so I give Verilet rents of 0 and -100, bedrooms '7' and email not-an-email
        Expected: 2. Each is rejected with a ZodError and no network call

        Unit Tests:
        Found in server/tests path in Main Branch

- User Story 69: As a student, I want to save the results of my scans to look at later.

      System Tests:

      Scenario 1: Signed-out request is rejected (Pass)
        Actions: 1. As a student, I want my saved scans kept private, so I send GET, POST, GET /:id and DELETE /:id requests to Verilet's /api/scans without being signed in
        Expected: 2. Verilet returns HTTP 401 with { success: false, error: "Log in to continue." } for each and saves nothing

        Scenario 2: Clerk keys are misconfigured (Pass)
        Actions: 1. As a student, I want Verilet to fail safely when sign-in is misconfigured, so I request GET /api/scans with each Clerk key set to blank, spaces or the wrong kind of key
        Expected: 2. Verilet returns HTTP 503 with success: false and an error message, without crashing

        Scenario 3: Save a scan (Pass)
        Actions: 1. As a student, I want to save my scan for later, so I POST a valid scan to Verilet while signed in, then one with only the required fields, a null score and a SKIPPED check
        Expected: 2. Verilet returns HTTP 201 with id and createdAt, saves each under my user ID and leaves userId out of the response. Missing text returns '', missing payment, deposit and fee return null, and photoCount is 0

        Scenario 4: Invalid scan is not saved (Pass)
        Actions: 1. As a student, I want bad data rejected, so I POST scans to Verilet with a missing rent, javascript: link, unknown payment, negative deposit, score of 101, MAYBE check status and extra userId
        Expected: 2. Verilet returns HTTP 400 with details naming the field and saves nothing

        Scenario 5: View my saved scans (Pass)
        Actions: 1. As a student, I want to look back at my scans, so I request GET /api/scans from Verilet after saving scans under two users, then as a user with 101 scans
        Expected: 2. Verilet returns only the signed-in user's scans, newest first, with at most 100

        Scenario 6: Open one saved scan (Pass)
        Actions: 1. As a student, I want only myself to open my scan, so I request it from Verilet as its owner and as another user, then request an unknown ID and a malformed ID
        Expected: 2. The owner gets HTTP 200 with the scan. The other three requests get HTTP 404

        Scenario 7: Delete a saved scan (Pass)
        Actions: 1. As a student, I want to remove scans I no longer need, so I try to delete my scan as another user, delete an unknown ID, then delete my scan as myself
        Expected: 2. The first two return HTTP 404 and delete nothing. The owner's request returns HTTP 200 with { id } and removes the scan

        Scenario 8: Database failure (Pass)
        Actions: 1. As a student, I want to know when saving or loading fails, so I send POST and GET requests to Verilet's /api/scans with the mocked database throwing errors
        Expected: 2. Verilet returns HTTP 500 with "We couldn't save that scan." and "We couldn't load your scans." without crashing

      Unit Tests:
      Found in server/tests path in Main Branch

- User Story 70: As a student, I want to see a risk rating of the listing I care about.

        System Tests:

        Scenario 1: Valid listing is evaluated (Pass)
        Actions: 1. As a student, I want my listing checked, so I send a complete, valid listing to Verilet's POST /api/evaluate
        Expected: 2. Verilet returns HTTP 200 with success: true and data.rawChecks containing results for all 9 checkers

        Scenario 2: Malformed listing is rejected (Pass)
        Actions: 1. As a student, I want to know when listing details are invalid, so I send Verilet a negative rent, invalid URL and invalid bedroom category
        Expected: 2. Verilet returns HTTP 400 with success: false, error: 'Validation failed' and detailed issues

        Scenario 3: Checks run at the same time (Pass)
        Actions: 1. As a student, I want my results without checks waiting on each other, so I run a Verilet evaluation with delayed mock workers and track execution
        Expected: 2. All 9 workers run concurrently through Promise.allSettled()

        Scenario 4: One check fails (Pass)
        Actions: 1. As a student, I want results even if one check fails, so I run a Verilet evaluation with one worker throwing an exception
        Expected: 2. Verilet returns HTTP 200, keeps the healthy results and marks the failed check { status: 'skipped', flag: null, error: 'WORKER_FAILED' }

        Scenario 5: One check times out (Pass)
        Actions: 1. As a student, I don't want a stuck check to block my results, so I run a Verilet evaluation with one worker exceeding 5,000ms
        Expected: 2. Verilet returns HTTP 200 and marks that check skipped with WORKER_FAILED, without delaying the others

        Scenario 6: High risk (Pass)
        Actions: 1. As a student, I want serious warning signs reflected in the rating, so I run Verilet's calculateListingScore with crypto payment, advance fee and rent under 50% of baseline
        Expected: 2. Verilet caps the score at 100 with rating HIGH

        Scenario 7: Low risk (Pass)
        Actions: 1. As a student, I want a compliant listing rated low, so I score fully compliant results in Verilet
        Expected: 2. The score is 0, the rating is LOW and all checks are OK

        Scenario 8: Medium risk (Pass)
        Actions: 1. As a student, I want moderate warning signs shown, so I score an out-of-state area code, a deposit between 1x and 2x rent and an excessive fee in Verilet
        Expected: 2. The score is 40 with rating MEDIUM

        Scenario 9: Non-flagged checks add no points (Pass)
        Actions: 1. As a student, I don't want missing information counted against a listing, so I score SKIPPED, OK, UNKNOWN and failed-worker results in Verilet
        Expected: 2. Each has scoreImpact: 0 and the total is unaffected

        Scenario 10: Not enough data (Pass)
        Actions: 1. As a student, I want to know when there isn't enough to rate, so I score results with 0, 1 and 2 evaluable checks in Verilet
        Expected: 2. Verilet returns score: null, INSUFFICIENT_DATA and a summary saying at least 3 checks are required

        Scenario 11: Three clean checks (Pass)
        Actions: 1. As a student, I want a rating once enough checks run, so I score 3 compliant and 6 skipped checks in Verilet
        Expected: 2. The score is 0 with rating LOW

        Scenario 12: Complete check details (Pass)
        Actions: 1. As a student, I want to understand each check, so I inspect all 9 checks returned by Verilet
        Expected: 2. Each has a valid id, title, status, scoreImpact, detail and evidence (a value or null)

        Scenario 13: Score is included in the response (Pass)
        Actions: 1. As a student, I want a risk rating for my listing, so I send a valid JSON listing to Verilet with mocked workers
        Expected: 2. Verilet returns HTTP 200 with score, rating, summary, checks and rawChecks

        Scenario 14: Invalid JSON values (Pass)
        Actions: 1. As a student, I want bad values rejected, so I send Verilet an invalid URL, non-positive rent and rent as a string
        Expected: 2. Verilet returns HTTP 400 with 'Validation failed' and details

        Scenario 15: Disguised phone number is scored (Pass)
        Actions: 1. As a student, I want disguised contact details counted, so I evaluate OBFUSCATED_CONTACT results in Verilet, with and without evidence
        Expected: 2. Verilet shows FLAG, applies POINTS_OBFUSCATED_CONTACT and shows the evidence or "Area code: <areaCode>"

        Scenario 16: Submit the listing form (Pass)
        Actions: 1. As a student, I want to check a listing from the form, so I submit valid details and a photo in Verilet
        Expected: 2. Verilet sends one JSON POST to /api/evaluate without the photo, with an abort signal, and returns a normalized result

        Scenario 17: Loading state (Pass)
        Actions: 1. As a student, I want to see that my check is running, so I submit Verilet's form and keep the request pending
        Expected: 2. The gear overlay appears and the inputs, Submit and Autofill are disabled. No overlay appears when idle

        Scenario 18: Reduced motion (Pass)
        Actions: 1. As a student who prefers less motion, I submit a Verilet check with prefers-reduced-motion: reduce enabled
        Expected: 2. Verilet shows a static loading indicator

        Scenario 19: View the rating and details (Pass)
        Actions: 1. As a student, I want to know why I got a rating, so I view a scored Verilet result and open "More details"
        Expected: 2. The summary card shows the rating chip, title and advice. Details show the summary, score, progress bar and each check's status, detail, evidence and score impact where applicable

        Scenario 20: Insufficient data result (Pass)
        Actions: 1. As a student, I want an unrated listing shown clearly, so I submit one in Verilet that returns INSUFFICIENT_DATA
        Expected: 2. Verilet shows the neutral chip and explanation, with no "More details", "Share result" or score. The scan isn't saved or listed

        Scenario 21: Evaluation request fails (Pass)
        Actions: 1. As a student, I want to retry a failed check, so I submit in Verilet with a mocked network error, timeout and HTTP 500
        Expected: 2. Loading clears, my entries remain, Submit is enabled and a retry alert appears

        Scenario 22: Saved results reload (Pass)
        Actions: 1. As a student, I want saved ratings to reopen correctly, so I save and load a scan with a skipped check, a legacy scan and an unrated scan in Verilet
        Expected: 2. The scored and legacy scans load with defaults filled in, and the unrated scan is excluded

        Unit Tests:
        Found in server/tests path in Main Branch
        Found in client/tests path in Main Branch
