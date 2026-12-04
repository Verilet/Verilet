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

        Scenario 1: Landing page
        Input: Student is logged out.
        Action: Student opens /.
        Expected: Logged out, / shows the landing page with the <h1> "Check a rental listing before you pay" and no form. Result: Pass

        Scenario 2: Header
        Input: Student is logged out.
        Action: Student looks at the header.
        Expected: The header has the logo and a "How it works" link, and no separate About link. Result: Pass

        Scenario 3: Check page
        Input: Student is logged out.
        Action: Student opens /check.
        Expected: /check shows the form for logged-out users. Result: Pass

        Scenario 4: "Check a listing" links
        Input: The landing page.
        Action: Student inspects both "Check a listing" links.
        Expected: Both "Check a listing" links on the landing page have href="/check". Result: Pass

        Scenario 5: "See how it works" link
        Input: The landing page.
        Action: Student inspects the "See how it works" link.
        Expected: The "See how it works" link has href="/how-it-works". Result: Pass

        Scenario 6: Page sections
        Input: The landing page.
        Action: Student reads the page.
        Expected: The page contains the four <h2> sections listed in Specs, and the four checks. Result: Pass

        Scenario 7: Example result
        Input: The landing page.
        Action: Student views the example result.
        Expected: The example result shows HIGH RISK, 82, and the three reasons, and is labelled as an example. Result: Pass

        Scenario 8: No safety claim
        Input: The landing page.
        Action: Student reads the page.
        Expected: The page never states that a listing is "safe" and always includes the "not a guarantee" note. Result: Pass

        Scenario 9: Guide wording
        Input: The steps, checks, legend and Q&A.
        Action: Student reads the wording.
        Expected: Wording for steps, checks, legend and Q&A is exported from client/src/content/guide.ts. Result: Pass

        Scenario 10: Unknown pages
        Input: An unknown path, an unknown scan id, and /scans while logged out.
        Action: Student opens each one.
        Expected: An unknown path shows "Page not found" with a link home, an unknown scan id shows "We couldn't find that scan", and /scans redirects to / when logged out. Result: Pass

        Scenario 11: Sections appear on scroll
        Input: The landing page.
        Action: Student scrolls down.
        Expected: Sections start hidden with data-shown="false" and become data-shown="true" when they scroll into view. Result: Pass

        Scenario 12: Steps activate in order
        Input: The landing page steps.
        Action: Student scrolls the steps into view.
        Expected: When the steps scroll into view, each step becomes data-active="true" in order, on a set schedule. Result: Pass

        Scenario 13: No IntersectionObserver or reduced motion
        Input: A browser without IntersectionObserver, or with reduced motion.
        Action: Student opens the landing page.
        Expected: Every section has data-shown="true" and no step is active. Result: Pass

        Scenario 14: Landing page transition
        Input: The landing page.
        Action: Student plain-clicks a "Check a listing" link.
        Expected: Plays the car drive-through, stays on the page until it ends, and then opens /check with the "Listing link" box focused and the fade overlay removed when it ends. Result: Pass

        Scenario 15: Choosing a check
        Input: The landing page.
        Action: Student chooses a check.
        Expected: Choosing a check shows its reason, hides the other reasons, and highlights only the matching part of the example listing. Result: Pass

        Scenario 16: Result legend
        Input: The results page and the landing page.
        Action: Student opens the results page details panel.
        Expected: The results page details panel shows the four legend labels with their meanings, and the landing page does not. Result: Pass

        Scenario 17: Score count-up
        Input: The landing page example score, with and without scroll animation.
        Action: Student scrolls the example score into view.
        Expected: With scroll animation the example score starts at 0 and counts up when it comes into view; without it the score shows 82. Result: Pass

        Scenario 18: Scroll position
        Input: A link to another page, and the initial page load.
        Action: Student follows the link.
        Expected: Following a link to another page scrolls to the top, and the initial page load does not. Result: Pass

        Scenario 19: How it works page layout
        Input: The /how-it-works page.
        Action: Student opens it.
        Expected: /how-it-works shows the <h1> and an ordered list with exactly six stops in the specified order. Result: Pass

        Scenario 20: Stop content
        Input: The /how-it-works page.
        Action: Student reads any stop.
        Expected: Each stop has a label, an <h2> title, a "what we do" sentence, and a "Why it matters" note taken from GUIDE. Result: Pass

        Scenario 21: Header link
        Input: Student is logged out on /how-it-works.
        Action: Student looks at the header.
        Expected: The logged-out header "How it works" is a link to /how-it-works and is aria-current="page" on that page. Result: Pass

        Scenario 22: Car follows scrolling
        Input: The /how-it-works page.
        Action: Student scrolls.
        Expected: The car is present, and scrolling moves it and changes which stop has data-active="true". Result: Pass

        Scenario 23: Reduced motion
        Input: Reduced motion is on.
        Action: Student scrolls the page.
        Expected: No stop has data-active="true" after scrolling and the car does not move. Result: Pass

        Scenario 24: Decorative graphics
        Input: The house and car graphics.
        Action: Student opens the page.
        Expected: The house and car graphics are aria-hidden. Result: Pass

        Scenario 25: Closing link
        Input: The closing link.
        Action: Student inspects it.
        Expected: The closing link has href="/check". Result: Pass

        Scenario 26: Scroll listener cleanup
        Input: The /how-it-works page.
        Action: The page unmounts.
        Expected: Removing the scroll listener on unmount leaves no listener behind. Result: Pass

        Scenario 27: Reaching a stop
        Input: A scroll that crosses a stop.
        Action: Student scrolls past the stop.
        Expected: Crossing a stop plays a drive over several frames that ends exactly on that stop and then stops requesting frames. Result: Pass

        Scenario 28: Consistent drive length
        Input: Scrolls of different distances past a stop, and scrolling during a drive.
        Action: Student scrolls.
        Expected: The drive takes the same number of frames however far past the stop the page was scrolled, and scrolling during a drive does not change the car's path. Result: Pass

        Scenario 29: No stop crossed
        Input: A scroll that crosses no stop, including a small scroll back.
        Action: Student scrolls.
        Expected: The car does not move when no stop is crossed, including a small scroll back. Result: Pass

        Scenario 30: Long scroll
        Input: A long scroll, a new destination mid-drive, and scrolling up.
        Action: Student scrolls.
        Expected: A stop becomes data-active="true" only when the car reaches it; after a long scroll the car makes one continuous drive past each stop in order, and a new destination mid-drive changes course without a jump; scrolling up drives it back. Result: Pass

        Scenario 31: Status bar
        Input: The /how-it-works page.
        Action: Student scrolls and looks at the status bar.
        Expected: The status bar shows the label and status of the active stop, and stops behind the car are data-passed="true". Result: Pass

        Scenario 32: Status bar with reduced motion
        Input: Reduced motion is on.
        Action: Student scrolls the page.
        Expected: The status bar is not shown and no stop is data-passed="true". Result: Pass

        Scenario 33: Unmounting during animation
        Input: The car is mid-animation.
        Action: The page unmounts.
        Expected: Unmounting during the car's animation cancels the pending frame. Result: Pass

        Scenario 34: Closing link transition
        Input: The closing link.
        Action: Student plain-clicks it.
        Expected: Fades the page and stays on it until the fade ends; /check then opens with the car overlay, the "Listing link" box focused, and the car's body animating to that box's position and size; the overlay is removed when the morph ends. Result: Pass

        Scenario 35: No transition
        Input: Reduced motion is on, or a modified click.
        Action: Student clicks the closing link.
        Expected: The transition does not play. Result: Pass

        Unit Tests:
        Found in server\tests in Main Branch
        Found in client\tests in Main Branch

## Sprint 4:

- User Story 16: As a student, I want to know if the provided contact information is suspicious.

        System Tests:

        Scenario 1: AreaCodeModel validation
        Input: Area code records with a missing area-code array, or invalid area-code entries.
        Action: The records are validated against the AreaCodeModel schema.
        Expected: The AreaCodeModel enforces a required, unique, uppercase two-letter state code and a required array of valid three-digit area codes. Missing area-code arrays and invalid area-code entries fail schema validation. Result: Pass

        Scenario 2: Area code seed script
        Input: The area code seed script.
        Action: Run the seed script.
        Expected: Running the area code seed script populates the MongoDB areaCodes database's stateAreaCodes collection with California area codes, including 831 and regional Bay Area codes, and mappings for common comparison states. Result: Pass

        Scenario 3: Local California number
        Input: A California phone number with a local or regional area code, such as 831, 408, or 650.
        Action: Student runs the check.
        Expected: Returns status: "compliant" and flag: null. Result: Pass

        Scenario 4: Toll-free number
        Input: A commercial toll-free phone number beginning with 800, 888, 877, 866, 855, 844, or 833.
        Action: Student runs the check.
        Expected: Returns status: "compliant" and flag: null without querying MongoDB. Result: Pass

        Scenario 5: Out-of-state number
        Input: A phone number with an out-of-state area code, such as 305, 212, 512, or 206.
        Action: Student runs the check against California.
        Expected: Returns status: "warning" and flag: "NON_LOCAL_AREA_CODE" when evaluated against California. Result: Pass

        Scenario 6: Phone number normalization
        Input: Formatted inputs such as (831) 555-0199, +1 831 555 0199, and 831.555.0199.
        Action: Student runs the check.
        Expected: Phone number normalization correctly handles formatted inputs such as (831) 555-0199, +1 831 555 0199, and 831.555.0199. Result: Pass

        Scenario 7: Missing or unnormalizable phone
        Input: Missing phone inputs (undefined, null, or an empty string), or inputs that cannot be normalized to exactly 10 digits.
        Action: Student runs the check.
        Expected: Missing phone inputs return status: "skipped" and flag: null. Inputs that cannot be normalized to exactly 10 digits also return status: "skipped" and flag: null. Result: Pass

        Scenario 8: Non-string phone input
        Input: Non-string inputs, including numbers, booleans, and objects.
        Action: Student runs the check.
        Expected: Returns { success: false, error: "Invalid phone input parameter" } without crashing the process. Result: Pass

        Scenario 9: Missing mapping or database failure
        Input: Missing state mappings and MongoDB query failures.
        Action: Student runs the check.
        Expected: Returns a failure envelope without producing unhandled exceptions. Result: Pass

        Scenario 10: Target state handling
        Input: A lowercase target state, and no target state.
        Action: Student runs the check.
        Expected: The target state is normalized to uppercase before the database query, and California (CA) is used as the default target state when no target state is supplied. Result: Pass

        Scenario 11: International number
        Input: An international phone number provided with a leading + and a non-U.S. country calling code.
        Action: Student runs the check.
        Expected: Returns status "warning" and flag "INTERNATIONAL_PHONE_NUMBER". The number is not evaluated against the U.S. state area-code mappings. Result: Pass

        Scenario 12: Spelled-out phone number
        Input: A description containing at least seven decoded phone digits, at least two spelled-out number words, and a majority of digits contributed by spelled-out number words, such as eight three one five five five zero one nine nine.
        Action: Student runs the check.
        Expected: Returns status violation and flag OBFUSCATED_CONTACT, with the matched snippet provided as evidence. Result: Pass

        Scenario 13: Mixed words and digits
        Input: A description containing a sequence of spelled-out and numeric digits separated by spaces or punctuation, such as eight three one - five five five - 0199.
        Action: Student runs the check.
        Expected: Returns status violation and flag OBFUSCATED_CONTACT when the sequence meets the detection threshold. Result: Pass

        Scenario 14: Compound number words
        Input: A description containing compound number words, such as eight thirty one, five fifty five, or sequences connected by "and" (including "thirty and one").
        Action: Student runs the check.
        Expected: Returns status violation when the decoded sequence meets the detection threshold. Result: Pass

        Scenario 15: Leetspeak
        Input: A description containing leetspeak character substitutions in a phone-shaped pattern, such as 831-555-O199 or 83I-555-0199.
        Action: Student runs the check.
        Expected: Returns status violation and flag OBFUSCATED_CONTACT. Result: Pass

        Scenario 16: Normal prose with number words
        Input: Natural descriptive prose containing number words, such as two bedrooms in three weeks or five minutes walk to campus.
        Action: Student runs the check.
        Expected: Returns status compliant and flag null. Result: Pass

        Scenario 17: Phone number plus one number word
        Input: A numeric phone number followed by a single unrelated number word, such as "Call 831-555-0199, one of our agents will help".
        Action: Student runs the check.
        Expected: Does not trigger an obfuscation violation. Result: Pass

        Scenario 18: Date plus one number word
        Input: A date followed by a single unrelated number word, such as "Available 12/01/2025, one bedroom left".
        Action: Student runs the check.
        Expected: Does not trigger an obfuscation violation. Result: Pass

        Scenario 19: Extracting a phone number
        Input: Description text with, or without, a commonly formatted phone number.
        Action: Call extractPhoneFromDescription(description).
        Expected: Extracts the first standard numeric 10-digit phone number candidate from description text, including commonly formatted phone numbers, or returns null when no qualifying phone number is found. Result: Pass

        Scenario 20: Missing description
        Input: Missing descriptions (undefined, null, empty strings, or whitespace-only strings).
        Action: Student runs the check.
        Expected: Returns status skipped and flag null. Result: Pass

        Scenario 21: Non-string description
        Input: Non-string inputs, including numbers, booleans, and objects.
        Action: Student runs the check.

        Expected: Returns { success: false, error: 'Invalid description input parameter' } without crashing the process. Result: Pass
        Scenario 22: Obfuscated scam samples
        Input: At least four distinct obfuscated scam description samples.
        Action: Student runs the check on each.
        Expected: The service supports at least four distinct obfuscated scam description samples and correctly identifies their disguised phone-number patterns. Result: Pass

        Scenario 23: Clean samples
        Input: At least three distinct clean descriptive prose samples, plus the date and numeric-phone false-positive examples.
        Action: Student runs the check on each.
        Expected: The service does not flag at least three distinct clean descriptive prose samples and correctly handles the date and numeric-phone false-positive examples. Result: Pass

        Unit Tests:
        Found in server\tests in Main Branch

- User Story 17: As a student renter, I want to verify that a rental company or property management agency is an officially registered business, so that I don't send money or personal details to a fake entity.

        System Tests:

        Scenario 1: Matching company
        Input: A successful 200 response with matching company data.
        Action: Student runs the business check.
        Expected: Returns { success: true, data: company }. Result: Pass

        Scenario 2: Empty companies list
        Input: A successful 200 response with an empty companies list.
        Action: Student runs the business check.
        Expected: Returns { success: true, data: null }. Result: Pass

        Scenario 3: Invalid or blank query
        Input: Invalid or blank query strings.
        Action: Student runs the business check.
        Expected: Returns { success: true, data: null } without calling fetch. Result: Pass

        Scenario 4: Duplicate calls
        Input: Duplicate calls for the same normalized name.
        Action: Student runs the business check twice.
        Expected: Returns the cached result and only triggers fetch once. Result: Pass

        Scenario 5: Missing API key
        Input: OPENCORPORATES_API_KEY is missing.
        Action: Student runs the business check.
        Expected: Returns { success: true, data: null, error: 'API_KEY_MISSING' } without dispatching an HTTP request. Result: Pass

        Scenario 6: Request format
        Input: A valid company name.
        Action: Student runs the business check.
        Expected: Requests are sent to the OpenCorporates search endpoint with jurisdiction_code=us_ca, the API token, the URL-encoded query, and a 5000ms timeout signal. Result: Pass

        Scenario 7: Rate limit
        Input: An HTTP 429 rate limit response.
        Action: Student runs the business check.
        Expected: Returns { success: false, data: null, error: 'RATE_LIMITED' }. Result: Pass

        Scenario 8: Timeouts and other failures
        Input: A timeout, 401/403, 404, other non-2xx (such as 500 or 503), a 200 with a malformed body, or any other failure.
        Action: Student runs the business check.
        Expected: Timeouts and other failures abort cleanly, never throw, and are not cached. Each returns { success: false, data: null, error } where error is one of: 'TIMEOUT' (requests longer than 5000ms), 'UNAUTHORIZED' (401/403), 'NOT_FOUND' (404), 'UPSTREAM_ERROR' (other non-2xx, such as 500 or 503), 'INVALID_RESPONSE' (200 with a malformed body), or 'NETWORK_ERROR' (any other failure). Result: Pass

        Unit Tests:
        Found in server/tests path in Main Branch

- User Story 24: As a student, I want to share the result of my scan with others, so the people I plan to rent with can see the score and why the listing was flagged.

        System Tests:

        Scenario 1: Share path
        Input: A finished scan.
        Action: Call sharePathFor(scan), then readSharedScan on its data.
        Expected: sharePathFor(scan) returns a path that starts with /shared/ and uses only URL-safe characters, and readSharedScan on its data gives back the shareable fields with the same values. Result: Pass

        Scenario 2: Private fields excluded
        Input: A share link.
        Action: Inspect the data in the link.
        Expected: The data in the link never contains the scan's contact phone, landlord name, description, photos or ID. Result: Pass

        Scenario 3: Opening a share link while signed out
        Input: A valid /shared/<data> link.
        Action: Open it while signed out.
        Expected: Opening /shared/<data> while signed out shows the listing summary, the rating chip and headline, the score out of 100, every check's title, detail and status, and the day it was checked, with a "Check this listing yourself" link that opens /check with the listing link filled in. Result: Pass

        Scenario 4: Shared page behavior
        Input: A valid /shared/<data> link, signed in or signed out.
        Action: Open it.
        Expected: The shared page shows the "Someone shared this result" note, has no Share button and no link to My scans, and shows the same result when signed in. Result: Pass

        Scenario 5: Invalid share link
        Input: A link whose data isn't URL-safe base64, isn't JSON, or doesn't match the schema (for example a score of 150 or a javascript: listing link).
        Action: Open it.
        Expected: Shows "This share link doesn't work" and no result, without crashing. Result: Pass

        Scenario 6: Share with navigator.share
        Input: A results page in a browser with navigator.share.
        Action: Press Share.
        Expected: With navigator.share, pressing Share on the results page opens the share sheet with the title "Verilet result", the one-line summary, and a link whose path opens the same result through readSharedScan, and the button reads "Shared". Result: Pass

        Scenario 7: Closing the share sheet
        Input: The share sheet is open.
        Action: Close it without sharing.
        Expected: Closing the share sheet leaves the button reading "Share result", announces nothing, and copies nothing. Result: Pass

        Scenario 8: Share without navigator.share
        Input: A results page in a browser without navigator.share.
        Action: Press Share.
        Expected: Without navigator.share, pressing Share copies the summary and the share link on its own line, and the button reads "Copied". Result: Pass

        Scenario 9: Sharing and copying both fail
        Input: Both sharing and copying fail.
        Action: Press Share.
        Expected: The button reads "Couldn't share", and the page doesn't crash. Result: Pass

        Scenario 10: Share from My scans
        Input: A saved scan on My scans.
        Action: Press the row's Share button.
        Expected: On My scans, a row's Share button shares that row's scan, reads the status, and the live region announces it with the listing's title; the status is gone after two seconds. Result: Pass

        Unit Tests:
        Found in server/tests path in Main Branch
        Found in client/tests path in Main Branch

- User Story 64: As a student, I want to know if the housing is being listed elsewhere.

        System Tests:

        Scenario 1: Address match
        Input: An address that appears on a site that is not blocked.
        Action: Student runs the check.
        Expected: Returns that listing in matches with its URL, site name, title, and matchedBy: ['address']. Result: Pass

        Scenario 2: Five or more address matches
        Input: An address search that finds 5 or more qualifying listings.
        Action: Student runs the check.
        Expected: The first 5 are returned and the photo search is not run. Result: Pass

        Scenario 3: Photo search fills the gap
        Input: An address search that finds fewer than 5, with listing photos.
        Action: Student runs the check.
        Expected: The photo search runs on at most the first 5 photos and adds its matches until there are 5. A listing found by both searches appears once with
        matchedBy: ['address', 'photo']. Result: Pass

        Scenario 4: Fewer than five total
        Input: Both searches together find fewer than 5 listings.
        Action: Student runs the check.
        Expected: All of them are returned (0 to 4) without an error. Result: Pass

        Scenario 5: Blocked sites
        Input: Craigslist, Pinterest, image-host, and non-Marketplace Facebook results, and results from other sites.
        Action: Student runs the check.
        Expected: Craigslist, Pinterest, image-host, and non-Marketplace Facebook results are never returned from either search; results from any other site, including unknown sites, are kept. Result: Pass

        Scenario 6: Listing's own URL
        Input: The listing's own URL (excludeUrl), possibly with a different query string or trailing slash.
        Action: Student runs the check.
        Expected: The listing's own URL (excludeUrl) is never returned, even with a different query string or trailing slash. Result: Pass

        Scenario 7: Which searches run
        Input: An address-only listing, a photo-only listing, input with no address and no photos, and a photo that isn't a URL.
        Action: Student runs the check.
        Expected: An address-only listing runs only the address search, a photo-only listing runs only the photo search, and input with no address and no photos, or a photo that isn't a URL, is rejected. Result: Pass

        Scenario 8: Search failure or timeout
        Input: A search that fails or takes longer than 5 seconds.
        Action: Student runs the check.
        Expected: It is named in failedSources, the other search still runs when allowed, and the function does not throw. Result: Pass

        Scenario 9: Incomplete search results
        Input: A search result that is missing its URL, and result titles containing HTML tags.
        Action: Student runs the check.
        Expected: A search result that is missing its URL is skipped without failing the search, and HTML tags are removed from result titles. Result: Pass

        Scenario 10: Rent below the reference
        Input: A listing's rent at least 15% below the reference rent with no contact match, a gap of exactly 15%, a gap of 14%, and a listing rent higher than the reference.
        Action: Student runs the check.
        Expected: The result is violation with flag DUPLICATE_LISTING_MISMATCH. A gap of exactly 15% is flagged, a gap of 14% is not, and a listing rent higher than the reference is never flagged. Result: Pass

        Scenario 11: Reference copies
        Input: Copies with an MLS number, copies on trusted listing sites, and open-site copies.
        Action: Student runs the check.
        Expected: Copies with an MLS number are the reference when present; otherwise trusted listing sites are the reference; open-site copies are never the reference, even when their rent is lower than the listing's. Result: Pass

        Scenario 12: Reference rent
        Input: Reference copies with rent ranges, a different bedroom count, or a for_sale, sold, or off_market type.
        Action: Student runs the check.
        Expected: The reference rent is the median of the reference copies' rents, using the lowest rent of a range, and copies with a different bedroom count or a for_sale, sold, or off_market type are left out of the comparison. Result: Pass

        Scenario 13: Phone mismatch
        Input: The listing and the reference copies have phones, and the listing phone matches none of them; the same phone written in a different format.
        Action: Student runs the check.
        Expected: A listing phone that matches none of them is reported in the message as a contact mismatch but is not flagged (compliant, flag: null) unless the rent is also 15% or more below the reference, and the same phone written in a different format is not a mismatch. Result: Pass

        Scenario 14: Email comparison
        Input: The listing or the reference copies have no phone; emails on a different domain, a free email domain, or the same company domain.
        Action: Student runs the check.
        Expected: Emails are compared instead: a different address on a different domain or on a free email domain is reported as a mismatch (not flagged on its own), and a different address on the same company domain is not a mismatch. Result: Pass

        Scenario 15: Matching contact
        Input: The listing's phone or email matches a reference copy; or no contact can be compared and the rent agrees.
        Action: Student runs the check.
        Expected: The result is compliant with flag: null even if the rent is 15% or more below the reference; it is also compliant when no contact can be compared and the rent agrees. Result: Pass

        Scenario 16: Nothing to compare
        Input: No copies found, a failed copy search, only open-site copies, or no comparable copy.
        Action: Student runs the check.
        Expected: The result is skipped with flag: null and a reason-specific message. Result: Pass

        Scenario 17: Scraping copies
        Input: Matches where a scrape fails, times out after 15 seconds, or returns malformed data, and fields in unexpected forms (a reversed rent range, a numeric bedroom count, an unknown listing type).
        Action: Call checkListingCopies.
        Expected: checkListingCopies scrapes every match with Firecrawl JSON extraction in parallel; a scrape that fails, times out after 15 seconds, or returns malformed data is left out without stopping the others, a field in an unexpected form (a reversed rent range, a numeric bedroom count, an unknown listing type) is cleaned up instead of dropping the copy, and the function does not throw. Result: Pass

        Scenario 18: Invalid input
        Input: A non-positive rent, an unknown bedroom value, or an invalid email.
        Action: Student runs the check.
        Expected: Rejected with a ZodError and makes no network call. Result: Pass

        Unit Tests:
        Found in server/tests path in Main Branch

- User Story 69: As a student, I want to save the results of my scans to look at later.

      System Tests:

      Scenario 1: Not signed in
      Input: A request to any /api/scans route without a signed-in user.
      Action: Send the request.
      Expected: Answers HTTP 401 with { "success": false, "error": "Log in to continue." }. Result: Pass

      Scenario 2: Clerk keys not configured
      Input: CLERK_SECRET_KEY or CLERK_PUBLISHABLE_KEY missing, blank or the wrong kind of key.
      Action: Send a request to /api/scans.
      Expected: /api/scans answers HTTP 503 with the error envelope instead of crashing. Result: Pass

      Scenario 3: Save a scan
      Input: A valid body, including a listing /api/evaluate accepts with a null score and SKIPPED checks.
      Action: POST /api/scans as a signed-in user.
      Expected: Saves the scan under the signed-in user's ID and answers HTTP 201 with the saved scan, including id and createdAt and leaving out userId. Any listing /api/evaluate accepts can be saved, including one with a null score and SKIPPED checks. Result: Pass

      Scenario 4: Invalid scan body
      Input: A body with a missing, invalid or unknown field.
      Action: POST /api/scans.
      Expected: Answers HTTP 400 with details naming the field, and saves nothing. Result: Pass

      Scenario 5: List scans
      Input: A signed-in user with saved scans, and other users' scans.
      Action: GET /api/scans.
      Expected: Returns only the signed-in user's scans, newest first, and at most 100 of them. Result: Pass

      Scenario 6: Get one scan
      Input: The owner's scan, another user's scan, an unknown ID, and a malformed ID.
      Action: GET /api/scans/:id.
      Expected: Returns a scan to its owner, and answers HTTP 404 for another user's scan, an unknown ID or a malformed ID. Result: Pass

      Scenario 7: Delete a scan
      Input: The owner's scan, another user's scan, and an unknown ID.
      Action: DELETE /api/scans/:id.
      Expected: Removes the owner's scan, and answers HTTP 404 for another user's scan or an unknown ID without deleting anything. Result: Pass

      Scenario 8: Database failure
      Input: The database fails.
      Action: POST /api/scans and GET /api/scans.
      Expected: Both answer HTTP 500 with the error envelope instead of crashing. Result: Pass

      Unit Tests:
      Found in server/tests path in Main Branch

- User Story 70: As a student, I want to see a risk rating of the listing I care about.

        System Tests:

        Scenario 1: Valid listing payload
        Input: A valid listing payload.
        Action: POST /api/evaluate.
        Expected: Accepts it and returns HTTP 200 with standard envelope { success: true, data: { rawChecks } } containing keyed results for all 9 checkers. Result: Pass

        Scenario 2: Malformed payload
        Input: Malformed payloads (e.g., negative rent, invalid URL, or invalid bedroom category).
        Action: POST /api/evaluate.
        Expected: Returns HTTP 400 with { success: false, error: 'Validation failed' } and detailed validation issues. Result: Pass

        Scenario 3: Concurrent workers
        Input: A valid listing payload.
        Action: POST /api/evaluate.
        Expected: All 9 worker functions are dispatched concurrently via Promise.allSettled() rather than sequentially. Result: Pass

        Scenario 4: Worker failure
        Input: One or more workers throw an unhandled exception or reject.
        Action: POST /api/evaluate.
        Expected: The endpoint still returns HTTP 200, isolating the failure and marking those individual checks with fallback { status: 'skipped', flag: null, error: 'WORKER_FAILED' }. Result: Pass

        Scenario 5: Worker timeout
        Input: A worker hangs or exceeds the 5,000ms timeout.
        Action: POST /api/evaluate.
        Expected: The check safely returns fallback { status: 'skipped', flag: null, error: 'WORKER_FAILED' } without delaying other checks or failing the HTTP request. Result: Pass

        Scenario 6: High risk
        Input: A listing with multiple high-severity violations (e.g. untraceable cryptocurrency payment and rent < 50% baseline).
        Action: POST /api/evaluate.
        Expected: Accumulates points correctly and caps at a maximum score of 100 with rating HIGH. Result: Pass

        Scenario 7: Low risk
        Input: A listing with compliant checks and no violations.
        Action: POST /api/evaluate.
        Expected: Receives a composite score between 0 and 39 with rating LOW. Result: Pass

        Scenario 8: Medium risk
        Input: A listing with moderate risk violations (e.g. out-of-state area code and non-compliant security deposit between 1x and 2x rent).
        Action: POST /api/evaluate.
        Expected: Calculates a composite score between 40 and 69 with rating MEDIUM. Result: Pass

        Scenario 9: Zero-point statuses
        Input: Checks with status SKIPPED, OK, or UNKNOWN (including worker failure fallbacks).
        Action: POST /api/evaluate.
        Expected: They strictly contribute 0 points to the composite score. Result: Pass

        Scenario 10: Insufficient data
        Input: Fewer than 3 checks have sufficient evaluable data (including the all-skipped edge case).
        Action: POST /api/evaluate.
        Expected: The engine returns score: null, rating INSUFFICIENT_DATA, and a summary explaining that at least 3 checks are required. Result: Pass

        Scenario 11: Enough data, no violations
        Input: 3 or more checks are evaluated without violations.
        Action: POST /api/evaluate.
        Expected: A numeric score of 0 and rating LOW are returned rather than INSUFFICIENT_DATA. Result: Pass

        Scenario 12: Check fields
        Input: The returned checks array.
        Action: Inspect each check.
        Expected: Each check in the returned checks array includes valid id, title, status (FLAG | UNKNOWN | OK | SKIPPED), scoreImpact, detail, and optional evidence. Result: Pass

        Unit Tests:
        Found in server/tests path in Main Branch
        Found in client/tests path in Main Branch
