# Test Plan & Report

**Product:** Verilet

**Team:** Verilet

**Date:** 11/25/26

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

        Scenario 1: User checks a shared room priced far below average (Pass)
        Actions: 1. Run the SCRUM-19-T-1 tests with rent = 400 for a shared room in ZIP 95060,
        where the average is $1,000
        Expected: 2. The listing is flagged as under 50% of the average.

        Scenario 2: User checks a single room priced far below average (Pass)
        Actions: 1. Fill in Monthly rent = 900, Bedrooms = Room, City or address = 536 High St, Santa Cruz, CA
        and click "Check listing"
        Expected: 2. User should see Price Baseline Comparison marked FLAG, explaining that $900 is under half
        the average for a single room and that this price is suspicous.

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
        Actions: 1. Fill in a monthly rent = 900, a bedroom count = 1, Address = 1 Davenport Ave, Davenport, CA 95017 and click "Check listing"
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

        Scenario 10: A region is given without a ZIP (Pass)
        Actions: 1. Run the SCRUM-19-T-1 tests with rent = 1000 for a 1BR, region = san_jose, and no ZIP
        Expected: 2. The price checker uses San Jose averages.

        Scenario 11: User checks a studio, a 3-bedroom, and a 4-bedroom (Pass)
        Actions: 1. Fill in City or address = Santa Cruz, CA 95060 and check the listing three times with
        Bedrooms = Studio, 3 bed, and 4+ bed
        Expected: 2. Each time, user should see Price Baseline Comparison compare the rent with the average
        for that listing's own type (studio, 3BR, or 4BR)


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
        out or unavailable; check skipped", and Zoning and Land Use Compliance marked UNKNOWN; the rest of the result still loads

        Scenario 6: An address that isn't text is sent (Pass)
        Actions: 1. Run the SCRUM-20-T-1 tests with address = 123 (a number, not text)
        Expected: 2. The check returns "Invalid address input value" without crashing.

        Scenario 7: User checks a home zoned as residential (Pass)
        Actions: 1. Fill in the address or city = 1010 Pacific Ave, Santa Cruz, CA 95060 and click "Check listing"
        Expected: 2. User should see Zoning and Land Use Compliance marked OK with "Complies with lawful
        residential land use" and Evidence: Category: residential

        Scenario 8: User checks a business or government property (Pass)
        Actions: 1. Fill in the address or city = 809 Center St, Santa Cruz, CA 95060 and click
        "Check listing"
        Expected: 2. User should see Zoning and Land Use Compliance marked FLAG with "Property is designated for
        commercial or municipal use, not residential living"

        Scenario 9: User checks an empty lot (Pass)
        Actions: 1. Fill in the address or city = 108 Hillcrest Ter, Santa Cruz, CA 95060 and click
        "Check listing"
        Expected: 2. User should see Zoning and Land Use Compliance marked FLAG with "Property is classified as
        vacant land or unbuilt parcel"

        Scenario 10: County record has a missing or unknown land-use code (Pass)
        Actions: 1. Check a Santa Cruz County address whose parcel has no land-use code, or a code Verilet
        doesn't know (for example 999)
        Expected: 2. If the parcel's description still names a known type (for example "Residential Property"),
        user should see that result; if not, Zoning and Land Use Compliance is skipped with no false flag

        Scenario 11: Land-use data that isn't text is sent (Pass)
        Actions: 1. Run the SCRUM-20-T-2 tests with useCode = 20 (a number, not text)
        Expected: 2. The check returns "Invalid land use input values" without crashing.

        Unit Tests:
        Found in server\tests in Main Branch

- User Story 21: As a student, I want illegal deposits and excessive fees automatically flagged, so that I can avoid predatory rental scams.

        System Tests:

        Setup for every scenario: Open Verilet and go to /check; fill in Monthly rent = 1000,
        Bedrooms = 1 bed, City or address = Santa Cruz, CA 95060, and How does the landlord ask
        for payment? = Check or money order. Results are under "More details" on the results page.

        Scenario 1: User checks a deposit equal to one month's rent (Pass)
        Actions: 1. Fill in Security deposit = 1000 and click "Check listing"
        Expected: 2. User should see the deposit row marked OK

        Scenario 2: User checks a deposit between one and two months' rent (Pass)
        Actions: 1. Fill in Security deposit = 1500 and click "Check listing"
        Expected: 2. User should see the deposit row marked FLAG, warning that the deposit is above
           the standard limit

        Scenario 3: User checks a deposit over two months' rent (Pass)
        Actions: 1. Fill in Security deposit = 2500 and click "Check listing"
        Expected: 2. User should see the deposit row marked FLAG, saying the deposit is illegal

        Scenario 4: User leaves the deposit empty (Pass)
        Actions: 1. Leave Security deposit empty and click "Check listing"
        Expected: 2. User should see no deposit warning, and the rest of the result still loads

        Scenario 5: User enters an invalid deposit (Pass)
        Actions: 1. Fill in Security deposit = -500, then abc, and click "Check listing" each time
        Expected: 2. User should see an error under Security deposit, and the check does not run

        Scenario 6: User checks an application fee within the limit (Pass)
        Actions: 1. Fill in Application fee = 50, then 0, and click "Check listing" each time
        Expected: 2. User should see the application fee row marked OK

        Scenario 7: User checks an application fee over the limit (Pass)
        Actions: 1. Fill in Application fee = 100 and click "Check listing"
        Expected: 2. User should see the application fee row marked FLAG, saying the fee is too high

        Scenario 8: User leaves the application fee empty (Pass)
        Actions: 1. Leave Application fee empty and click "Check listing"
        Expected: 2. User should see no application fee warning, and the rest of the result still loads

        Scenario 9: User checks an application fee exactly at the limit (Pass)
        Actions: 1. Fill in Application fee = 65 and click "Check listing"
        Expected: 2. User should see the application fee row marked OK

        Scenario 10: A different application fee limit is set (Pass)
        Actions: 1. Run the deposit and fee unit tests with a limit of 70 and fees of 68 and 75
        Expected: 2. The fee of 68 is accepted and the fee of 75 is flagged

        Scenario 11: User enters an invalid application fee (Pass)
        Actions: 1. Fill in Application fee = -10, then abc, and click "Check listing" each time
        Expected: 2. User should see an error under Application fee, and the check does not run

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

        Setup for every scenario: Open Verilet and go to /check; fill in Monthly rent = 1500,
        Bedrooms = 1 bed, City or address = Santa Cruz, CA 95060, and How does the landlord ask
        for payment? = Check or money order. Set State = CA unless the scenario says otherwise.
        Results are under "More details" on the results page.

        Scenario 1: Area code data is validated (Pass)
        Actions: 1. Run the AreaCodeModel tests with missing, lowercase, and invalid values
        Expected: 2. Bad values are rejected and the state is stored in uppercase

        Scenario 2: Area code data is seeded (Pass, developer test)
        Actions: 1. Run the seed script and look at the saved area codes
        Expected: 2. California includes 831 and Bay Area codes, and other common states are present

        Scenario 3: User checks a local California number (Pass)
        Actions: 1. Enter (831) 555-0199, then use area codes 408 and 650, and click "Check listing" each time
        Expected: 2. User should see the [phone row] marked OK

        Scenario 4: User checks a toll-free number (Pass)
        Actions: 1. Enter numbers starting with 800, 888, 877, 866, 855, 844, and 833, checking each
        Expected: 2. User should see the [phone row] marked OK

        Scenario 5: User checks an out-of-state number (Pass)
        Actions: 1. Enter numbers with area codes 305, 212, 512, and 206, checking each
        Expected: 2. User should see the [phone row] marked FLAG, warning that the number is not local

        Scenario 6: User pastes a formatted number (Pass)
        Actions: 1. Check (831) 555-0199, +1 831 555 0199, and 831.555.0199
        Expected: 2. User should see the same OK result for all three

        Scenario 7: User gives no number or an incomplete one (Pass)
        Actions: 1. Check with the phone field empty, then with 555-0199
        Expected: 2. User should see no phone warning

        Scenario 8: Phone data that isn't text is sent (Pass)
        Actions: 1. Run the tests with a number, boolean, and object as the phone input
        Expected: 2. Each is rejected without crashing

        Scenario 9: Area codes can't be looked up (Pass)
        Actions: 1. Run the tests with an unseeded state (OH) and with a database failure
        Expected: 2. The failure is reported without crashing

        Scenario 10: State is lowercase or missing (Pass)
        Actions: 1. Run the tests with state = "ca", then with no state
        Expected: 2. California area codes are used both times

        Scenario 11: User checks an international number (Pass)
        Actions: 1. Check +44 20 7946 0958, then +61 2 9374 4000
        Expected: 2. User should see the [phone row] marked FLAG, warning that the number is international

        Scenario 12: User checks a spelled-out number (Pass)
        Actions: 1. Paste Description and messages = "Text eight three one five five five zero one nine nine"
        and click "Check listing"
        Expected: 2. User should see the [hidden number row] marked FLAG, with the matched text as Evidence

        Scenario 13: User checks mixed words and digits (Pass)
        Actions: 1. Check the description "Call eight three one - five five five - 0199"
        Expected: 2. User should see the [hidden number row] marked FLAG

        Scenario 14: User checks compound number words (Pass)
        Actions: 1. Check the description "eight thirty one, five fifty five, zero one nine nine", then
        "eight thirty and one, five fifty and five, zero one nine nine"
        Expected: 2. User should see the [hidden number row] marked FLAG both times

        Scenario 15: User checks a number with letters for digits (Pass)
        Actions: 1. Check the description "831-555-O199", then "83I-555-0199"
        Expected: 2. User should see the [hidden number row] marked FLAG both times

        Scenario 16: User checks ordinary wording (Pass)
        Actions: 1. Check the description "two bedrooms in three weeks", then "five minutes walk to campus"
        Expected: 2. User should see no hidden number warning

        Scenario 17: User checks a normal number followed by a number word (Pass)
        Actions: 1. Check the description "Call 831-555-0199, one of our agents will help"
        Expected: 2. User should see no hidden number warning

        Scenario 18: User checks a date followed by a number word (Pass)
        Actions: 1. Check the description "Available 12/01/2025, one bedroom left"
        Expected: 2. User should see no hidden number warning

        Scenario 19: Phone number is found in a description (Pass)
        Actions: 1. Run the tests with a plain number, a formatted number, and text with no number
        Expected: 2. The first two numbers are found and nothing is found in the third

        Scenario 20: User leaves the description empty (Pass)
        Actions: 1. Check with the description empty, then with only spaces
        Expected: 2. User should see no hidden number warning

        Scenario 21: Description data that isn't text is sent (Pass)
        Actions: 1. Run the tests with a number, boolean, and object as the description
        Expected: 2. Each is rejected without crashing

        Scenario 22: User checks several disguised numbers (Pass)
        Actions: 1. Check each sample from Scenarios 12-15
        Expected: 2. User should see the [hidden number row] marked FLAG each time

        Scenario 23: User checks several clean descriptions (Pass)
        Actions: 1. Check each sample from Scenarios 16-18, then "one bathroom, two closets, quiet street"
        Expected: 2. User should see no hidden number warning

        Unit Tests:
        Found in server\tests in Main Branch

- User Story 17: As a student renter, I want to verify that a rental company or property management agency is an officially registered business, so that I don't send money or personal details to a fake entity.

        System Tests:

        Setup for every scenario: Open Verilet and go to /check; fill in Monthly rent = 1500,
        Bedrooms = 1 bed, City or address = Santa Cruz, CA 95060, and How does the landlord ask
        for payment? = Check or money order. Results are under "More details" on the results page.

        Scenario 1: User checks a registered rental company (Pass)
        Actions: 1. Fill in [company field] = Pacific Coast Rentals LLC and click "Check listing"
        Expected: 2. User should see the [company row] marked OK, showing the company's registration details

        Scenario 2: User checks a company with no registration (Pass)
        Actions: 1. Fill in [company field] = Zzqx Fake Rentals LLC and click "Check listing"
        Expected: 2. User should see that no registration was found for the company

        Scenario 3: User leaves the company name empty (Pass)
        Actions: 1. Leave [company field] empty, then enter only spaces, and click "Check listing" each time
        Expected: 2. User should see no company warning, and the rest of the result still loads

        Scenario 4: User checks the same company twice (Pass)
        Actions: 1. Run the tests that look up the same company with different capitals and spaces
        Expected: 2. Both give the same result, and the second reuses the first search

        Scenario 5: Company search is not set up (Pass)
        Actions: 1. Run the tests with no search key
        Expected: 2. The check reports that it couldn't search, without crashing

        Scenario 6: Search covers California businesses (Pass)
        Actions: 1. Run the tests that look up "Smith & Sons Realty"
        Expected: 2. California records are searched for the full name, including the "&"

        Scenario 7: Company search limit is reached (Pass)
        Actions: 1. Run the tests where the search limit is reached, then search again
        Expected: 2. The limit is reported, and the next search can succeed

        Scenario 8: Company search fails or is too slow (Pass)
        Actions: 1. Run the tests where the search times out or returns an error, then search again
        Expected: 2. The failure is reported without crashing, and the next search tries again

        Unit Tests:
        Found in server/tests path in Main Branch

- User Story 24: As a student, I want to share the result of my scan with others, so the people I plan to rent with can see the score and why the listing was flagged.

        System Tests:

        Scenario 1: Shared link shows the same result (Pass)
        Actions: 1. As a student, I want to share my scan result, so I check a listing whose address has
        special characters (for example "é"), press "Share result" and open the link
        Expected: 2. User should see the same listing summary, rating, score and checks as on the original
        results page, with the special characters displayed correctly

        Scenario 2: Shared result leaves out private details (Pass)
        Actions: 1. As a student, I want to share a result without exposing private details, so I check a
        listing with a contact phone number, landlord name, description and photo, press "Share result"
        and open the link
        Expected: 2. User should not see the phone number, landlord name, description or photo anywhere on
        the shared page

        Scenario 3: Signed-out visitor views a shared result (Pass)
        Actions: 1. As a student, I want my future roommates to see why a listing was flagged, so I open Verilet's /shared/<data> link while signed out, then click "Check this listing yourself"
        Expected: 2. Verilet shows the listing summary, rating chip and headline, score "82 / 100", every check's title, detail and status, and "Checked Nov 20, 2026". The link opens /check with the listing link filled in

        Scenario 4: Shared result is read-only (Pass)
        Actions: 1. As a student, I want others to view my result without access to my scans, so I open the Verilet share link signed out, then again with loggedIn turned on in the Preview bar
        Expected: 2. Both views show the same heading and score with the "Someone shared this result" note, and neither has a Share button or My scans link

        Scenario 5: Broken or changed link (Pass)
        Actions: 1. As a student, I want to know when a shared link is invalid, so I open a share link after
        deleting the second half of it, then open /shared/abc
        Expected: 2. User should see "This share link doesn't work" both times, with no score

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

        Setup for every scenario: Run the User Story 64 tests, which use simulated search results.

        Scenario 1: Listing is found by address (Pass)
        Actions: 1. Search for a home by address with no photos
        Expected: 2. The other listing is shown with its link, website and title

        Scenario 2: Address search finds enough listings (Pass)
        Actions: 1. Search for a home whose address matches 6 listings
        Expected: 2. The first 5 are shown and photos are not searched

        Scenario 3: Photos help find more listings (Pass)
        Actions: 1. Search with 6 photos for a home whose address matches only 2 listings
        Expected: 2. Up to 5 listings are shown, with no listing repeated

        Scenario 4: Fewer than 5 listings exist (Pass)
        Actions: 1. Search for a home with 2 other listings, then one with none
        Expected: 2. Two listings are shown, then none, with no error

        Scenario 5: Unrelated websites are left out (Pass)
        Actions: 1. Search where results include rental sites, Craigslist, Pinterest and Facebook groups
        Expected: 2. Craigslist, Pinterest and Facebook groups are left out

        Scenario 6: The student's own listing is left out (Pass)
        Actions: 1. Search where the results include the listing being checked
        Expected: 2. Only other listings are shown

        Scenario 7: Student gives only some details (Pass)
        Actions: 1. Search with only an address, only a photo, then neither
        Expected: 2. The first two search with what was given, and the last is rejected

        Scenario 8: One search fails (Pass)
        Actions: 1. Search while the address search or photo search is failing or too slow
        Expected: 2. The failed search is reported and available results are still shown

        Scenario 9: Search results are messy (Pass)
        Actions: 1. Search where one result has no link and another has formatting code in its title
        Expected: 2. The first is left out and the second has a clean title

        Scenario 10: Rent is much lower than elsewhere (Pass)
        Actions: 1. Compare rents of $1700, $1720 and $2400 when other listings ask $2000
        Expected: 2. Only $1700 is flagged

        Scenario 11: Reliable listings are compared first (Pass)
        Actions: 1. Compare against listings from more and less reliable websites
        Expected: 2. Reliable listings are used, and no comparison is made if there are none

        Scenario 12: Similar homes are compared (Pass)
        Actions: 1. Compare a 1-bedroom with rentals at $1900, $2000 and $3000, a $2000-$3500 range,
        a 2-bedroom and a home for sale
        Expected: 2. The typical rent is $2000, ignoring the 2-bedroom and the home for sale

        Scenario 13: Phone number differs (Pass)
        Actions: 1. Compare listings with different phone numbers, at the same rent and then a much lower one
        Expected: 2. The difference is mentioned, and the listing is flagged only with the lower rent

        Scenario 14: Email address differs (Pass)
        Actions: 1. Compare listings with different email addresses and no phone numbers
        Expected: 2. A different email is mentioned but not flagged; the same company's email counts as a match

        Scenario 15: Contact details or rent match (Pass)
        Actions: 1. Compare listings with matching contacts, then matching rent and no contacts
        Expected: 2. Neither is flagged

        Scenario 16: Listings can't be compared (Pass)
        Actions: 1. Compare when the search fails or no suitable listings exist
        Expected: 2. No comparison is made and the reason is given

        Scenario 17: One listing page can't be read (Pass)
        Actions: 1. Compare when some listing pages fail, are too slow or have bad information
        Expected: 2. Those pages are left out without crashing

        Scenario 18: Student enters invalid details (Pass)
        Actions: 1. Search with a rent of 0 or -100, an invalid bedroom count or an invalid email
        Expected: 2. Each is rejected before searching

        Unit Tests:
        Found in server/tests path in Main Branch

- User Story 69: As a student, I want to save the results of my scans to look at later.

      System Tests:

      Scenario 1: Signed-out user can't see saved scans (Not verified)
        Actions: 1. While signed out, go to /scans
        Expected: 2. User should be sent to the home page and see no saved scans

        Scenario 2: Sign-in is set up incorrectly (Pass, unit test only)
        Actions: 1. Try to view saved scans while sign-in is set up incorrectly
        Expected: 2. An error is reported without crashing

        Scenario 3: User saves a scan (Pass)
        Actions: 1. Sign in, check a listing with Monthly rent = 1500, Bedrooms = 1 bed,
        city or address = 530 High St, Santa Cruz, CA, and How does the landlord ask for
        payment? = Check or money order;
        2. go to /scans
        Expected: 3. User should see the new scan in the list

        Scenario 4: Invalid scan is not saved (Pass)
        Actions: 1. Try to save scans with missing or invalid details
        Expected: 2. Each is rejected, the problem detail is named, and nothing is saved

        Scenario 5: User views their saved scans (Pass)
        Actions: 1. View saved scans when two users have scans, then when one user has 101
        Expected: 2. Users see only their own scans, newest first, up to 100

        Scenario 6: User opens a saved scan (Pass)
        Actions: 1. Go to /scans and click the saved scan
        Expected: 2. User should see the same rating, score and checks as when it was first run

        Scenario 7: User deletes a saved scan (Pass)
        Actions: 1. Go to /scans and delete the saved scan; 2. refresh the page
        Expected: 3. User should no longer see the scan

        Scenario 8: Saving or loading fails (Pass)
        Actions: 1. Try to save and view scans while the database is failing
        Expected: 2. User is told "We couldn't save that scan." and "We couldn't load your scans."

      Unit Tests:
      Found in server/tests path in Main Branch

- User Story 70: As a student, I want to see a risk rating of the listing I care about.

        System Tests:

        Setup: Open Verilet and go to /check; unless a scenario says otherwise, fill in
        Monthly rent = 1500, Bedrooms = 1 bed, City or address = 530 High St, Santa Cruz, CA 95060,
        and How does the landlord ask for payment? = Check or money order. Scenarios marked
        "unit test only" are run with the User Story 70 tests.

        Scenario 1: User checks a valid listing (Not verified)
        Actions: 1. Click "Check listing"; 2. open "More details"
        Expected: 3. User should see a rating and the results of all 9 checks

        Scenario 2: User enters invalid details (Not verified)
        Actions: 1. Fill in Monthly rent = -5 and Listing link = not-a-url, then click "Check listing"
        Expected: 2. User should see errors for the invalid fields, and the check does not run

        Scenario 3: Checks run at the same time (Pass, unit test only)
        Actions: 1. Run a check where every check is delayed
        Expected: 2. The checks run together instead of one after another

        Scenario 4: One check fails (Pass, unit test only)
        Actions: 1. Run a check where one check fails
        Expected: 2. The other results are still shown and the failed one is skipped

        Scenario 5: One check is too slow (Pass, unit test only)
        Actions: 1. Run a check where one check takes over 5 seconds
        Expected: 2. It is skipped without holding up the others

        Scenario 6: User checks a high-risk listing (Not verified)
        Actions: 1. Fill in Monthly rent = 500, payment = Cryptocurrency, Description and messages =
        "Send deposit via Zelle prior to viewing" and click "Check listing"
        Expected: 2. User should see a HIGH risk rating

        Scenario 7: User checks a low-risk listing (Not verified)
        Actions: 1. Fill in Monthly rent = 4000 and click "Check listing"
        Expected: 2. User should see a LOW risk rating

        Scenario 8: Moderate warning signs (Pass, unit test only)
        Actions: 1. Score an out-of-state number, a deposit between 1x and 2x rent and a high fee
        Expected: 2. The score is 40 with a MEDIUM rating

        Scenario 9: Missing information adds no risk (Pass, unit test only)
        Actions: 1. Score checks that passed, were skipped, were unknown or failed
        Expected: 2. None of them adds to the score

        Scenario 10: Not enough information to rate (Pass, unit test only)
        Actions: 1. Score a listing where fewer than 3 checks can run
        Expected: 2. No score is given, and the reason is explained

        Scenario 11: Only three checks can run (Pass, unit test only)
        Actions: 1. Score a listing with 3 passed and 6 skipped checks
        Expected: 2. The score is 0 with a LOW rating

        Scenario 12: User reads each check (Not verified)
        Actions: 1. Click "Check listing" and open "More details"
        Expected: 2. User should see a title, status and explanation for each check

        Scenario 13: User sees the overall result (Not verified)
        Actions: 1. Click "Check listing"
        Expected: 2. User should see the rating, with the score and summary under "More details"

        Scenario 14: Rent that isn't a number (Not verified)
        Actions: 1. Fill in Monthly rent = abc and click "Check listing"
        Expected: 2. User should see an error under Monthly rent, and the check does not run

        Scenario 15: Disguised phone number affects the rating (Not verified)
        Actions: 1. Fill in Description and messages = "Call eight three one - five five five - 0199"
        and click "Check listing"
        Expected: 2. User should see the number flagged, with its effect on the score

        Scenario 16: User submits a listing with a photo (Not verified)
        Actions: 1. Add a photo and click "Check listing"
        Expected: 2. User should see a result

        Scenario 17: User waits for the result (Not verified)
        Actions: 1. Click "Check listing" and watch the page while it loads
        Expected: 2. User should see the gear animation, with the form and buttons disabled

        Scenario 18: User has reduced motion turned on (Not verified)
        Actions: 1. Turn on reduced motion and click "Check listing"
        Expected: 2. User should see a loading indicator that doesn't move

        Scenario 19: User views why they got a rating (Not verified)
        Actions: 1. Click "Check listing" and open "More details"
        Expected: 2. User should see the score, progress bar, and each check's details and evidence

        Scenario 20: Result without enough information (Pass, unit test only)
        Actions: 1. Show a result that can't be rated
        Expected: 2. An explanation is shown with no score or "Share result", and it isn't saved

        Scenario 21: The check fails (Not verified)
        Actions: 1. Disconnect from the server and click "Check listing"
        Expected: 2. User should see a retry message, with their entries still filled in

        Scenario 22: User reopens saved results (Pass, unit test only)
        Actions: 1. Load saved results, including older and unrated ones
        Expected: 2. Rated results open correctly and unrated ones are left out

        Unit Tests:
        Found in server/tests path in Main Branch
        Found in client/tests path in Main Branch
