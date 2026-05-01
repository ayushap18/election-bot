# Research Notes

Research last checked: 2026-04-27.

BallotGuide uses official or primary sources wherever possible. The content is intentionally process-focused, nonpartisan, and date-conservative. Exact dates, candidate lists, polling locations, and legal requirements must always be verified with the relevant election authority.

## Research policy

- Prefer official election commissions, government voter portals, and primary developer documentation.
- Treat secondary summaries as non-authoritative unless no official source exists.
- Do not infer exact election dates from old cycles.
- Explain process steps, not political choices.
- Keep country-specific notes scoped to the jurisdiction selected by the user.

## India election process sources

1. Election Commission of India, "How to Register"  
   URL: https://www.eci.gov.in/faq/en/how-to-register/  
   Used for: eligibility, online registration, Form 6, qualifying dates, and checking enrollment status.

2. Voters Services Portal, "Forms Dashboard"  
   URL: https://voters.eci.gov.in/home/forms  
   Used for: official forms for registration, address change, corrections, and EPIC replacement.

3. Election Commission of India, "How to Vote"  
   URL: https://www.eci.gov.in/faq/en/how-to-vote/  
   Used for: voter list requirement, polling booth information, candidate information, dates, timings, identity cards, and EVM information.

4. Election Commission of India, "Model Code of Conduct"  
   URL: https://www.eci.gov.in/mcc/  
   Used for: campaign behavior, anti-bribery and anti-intimidation notes, polling-day cooperation, and restrictions such as canvassing near polling stations and public meetings during the 48-hour period ending with poll close.

5. Election Commission of India, "Candidate Nomination"  
   URL: https://www.eci.gov.in/candidate-nomination  
   Used for: online nomination support, affidavits, and security deposit support.

6. Election Commission of India, "EVM/VVPAT"  
   URL: https://www.eci.gov.in/evm-vvpat  
   Used for: simple explanation of EVM control unit, balloting unit, and VVPAT transparency.

7. Election Commission of India, "cVIGIL Citizen App"  
   URL: https://www.eci.gov.in/cvigil-app  
   Used for: reporting Model Code of Conduct violations with incident details, location, time, photos, or videos.

## United States election process and lookup sources

8. Vote.gov, "Register to Vote"  
   URL: https://vote.gov/register  
   Used for: official US registration guidance and the principle that deadlines vary by state or territory.

9. USAGov, "How, When, and Where to Vote"  
   URL: https://www.usa.gov/how-to-vote  
   Used for: early voting, absentee/vote-by-mail, and state-specific voting rules.

10. National Association of Secretaries of State, "Can I Vote"  
    URL: https://www.nass.org/can-I-vote  
    Used for: registration status, polling place, ID, absentee/early voting, and local official links.

## Brazil election process sources

11. Tribunal Superior Eleitoral, "Elections"  
    URL: https://international.tse.jus.br/en/elections  
    Used for: Brazil election topics including election process, voter registration, candidate registration, electronic voting, biometrics, accessibility, and voting technology.

12. Tribunal Superior Eleitoral, "Election Process in Brazil"  
    URL: https://international.tse.jus.br/en/elections/election-process-in-brazil  
    Used for: election process phases such as voter registration, candidacy, financial reporting, electoral logistics, and post-election activities.

13. Tribunal Superior Eleitoral, "Elections every two years"  
    URL: https://international.tse.jus.br/en/elections  
    Used for: high-level rhythm of Brazilian elections and October election timing notes.

## Indonesia election process sources

14. Komisi Pemilihan Umum official portal  
    URL: https://www.kpu.go.id/  
    Used for: official Indonesian election authority context and public information entry point.

15. InfoPemilu, "Penghitungan Suara"  
    URL: https://info.pemilu.kpu.go.id/Pemilu/  
    Used for: vote counting at TPS and staged recapitulation through official administrative levels.

16. KPU, election stage and schedule pages  
    URL: https://www.kpu.go.id/  
    Used for: stages such as voter-list updating, participant registration, candidate registration, campaign, quiet period, voting, counting, and recapitulation.

## Mexico election process sources

17. Instituto Nacional Electoral official portal  
    URL: https://ine.mx/  
    Used for: INE role in organizing reliable, equitable election processes.

18. INE, "Credencial para Votar"  
    URL: https://ine.mx/credencial/  
    Used for: voter credential guidance.

19. INE, "Ubica tu Casilla"  
    URL: https://ubicatucasilla.ine.mx/  
    Used for: official voting-location lookup guidance.

20. INE, PREP  
    URL: https://prep2024.ine.mx/  
    Used for: preliminary election results program concepts based on polling-station tally sheets.

21. INE, Resultados Electorales  
    URL: https://resultados.ine.mx/  
    Used for: official public result verification by polling-station and geography levels.

## Google service sources

22. Google Civic Information API  
    URL: https://developers.google.com/civic-information/  
    Used for: supported US address lookup for polling places, early vote locations, candidate data, and election official information.

23. Gemini API documentation  
    URL: https://ai.google.dev/gemini-api/docs  
    Used for: optional Gemini answer generation endpoint design.

24. Google Calendar API documentation  
    URL: https://developers.google.com/workspace/calendar/api/  
    Used for: upgrade path from no-auth Calendar template links to OAuth-based event creation.

25. Google Sheets API `spreadsheets.values.get` documentation  
    URL: https://developers.google.com/sheets/api/reference/rest/v4/spreadsheets.values/get  
    Used for: optional read-only research/config sheet integration.

26. Google Drive API REST v3 documentation  
    URL: https://developers.google.com/workspace/drive/api/reference/rest/v3  
    Used for: optional read-only research document metadata and folder integration.

27. Google tag / GA4 documentation  
    URL: https://developers.google.com/tag-platform/gtagjs/reference  
    Used for: optional event measurement design without collecting user questions.

28. Google Maps JavaScript Places / Maps documentation  
    URL: https://developers.google.com/maps/documentation/javascript/places  
    Used for: optional polling-location mapping enhancement and public map search link strategy.

## Content decisions

- The app never invents exact election dates. Exact dates are election-specific and must come from official notifications or state/local authorities.
- The assistant gives process education, not legal advice.
- The assistant avoids political persuasion. It can explain how to compare official candidate information, but it does not recommend a party or candidate.
- India content is built from ECI sources; US content is built from Vote.gov, USAGov, NASS, and Google Civic Information API documentation.
- Brazil, Indonesia, and Mexico content is intentionally high-level, official-source-grounded, and scoped to common process steps.
- Google API integrations are optional. Demo mode must remain useful and safe without external network access or secrets.
