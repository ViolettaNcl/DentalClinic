# Hero artwork and Fillings prices
The existing emerald tooth artwork is shown as a background using contain, without vertical cropping or enlargement beyond its bounds. On phones the artwork occupies a responsive 3:2 background region and text begins below the subject. The remaining Studio modules are unchanged.

Fillings already had reference prices 3,500 and 5,000 RUB in its HTML, but only one catalogue slot was seeded. The detail-price manager correctly removes prices not present in the successful public API response. A one-time SQL migration supplies only missing slots 2 and 3 in existing databases, including checks for inactive rows. Fresh databases receive the same amounts from the seeder. Existing price rows, including slot 1, are not modified; the administrator retains control. No global static fallback overriding deliberate deactivation is introduced. The price remains a reference amount, not a quotation.

Source checks and regression tests added; migration execution and browser appearance on the deployed Render instance must be verified after deployment.
