# Green turtle satellite tracks from Gorgona National Natural Park, Colombia

Dataset DOI: [10.5061/dryad.8gtht773c](https://doi.org/10.5061/dryad.8gtht773c)

## Description of the data and file structure

Ten green turtles captured in Gorgona National Park during 2009–2012 were outfitted with satellite transmitters (either a Wildlife Computers SPOT-293A or Sirtrack SPOT 5). Devices were affixed with antennae forward to the highest point of each turtle’s carapace using a quick-setting epoxy (Anchorfix II, Sika). Transmitters provided location data via the Argos satellite constellation and were programmed (i.e., duty cycled) to alternate between on and off status at 6-h intervals, thereby providing transmissions for 12 h per day. Turtle locations were determined with the Argos positioning system, which categorized each satellite fix into one of six location classes (LCs) representing estimated accuracy: 3, 2, 1, 0, A, and B. Accuracy is assumed to be <150 m for LC 3, 150–350 m for LC 2, 351–1000 m for LC 1, and >1000 m for LC 0. No accuracy estimation is provided for LC A or LC B. A seventh class, LC Z, indicates a poor/erroneous fix.

### Files and variables

#### File: Amorocho_et_al_raw_argos.csv

##### Variables

* tag_id: Unique transmitter identifier (note ms_id for identifiers used in Amorocho et al.)
* lc: Argos location class; in order of estimated accuracy: 3, 2, 1, 0, A, B, or Z
* lat: Latitude in decimal degrees
* lon: Longitude in decimal degrees
* dateCOT: Date and time in the COT time zone
* ccl: Curved carapace length (cm)
* ms_id: Turtle identifier used in accompanying manuscript (1–10)

## Code/software

No one program is required. Analyses for the accompanying manuscript were completed in Program R, but many statistical software and/or GIS programs would be suitable.

## Access information

Raw location data are made available here. Contact the authors for more information.
