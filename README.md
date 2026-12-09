# Sea Turtle Tracker

---

**This project will be a web application where the user can track the migration patterns of sea turtles, or something along those lines. Why this? I fucking love sea turtles... big time**

**Importantly:** None of this will be written by AI. Not that I am against AI. I just want to sharpen my programming skills, not solely prompting skills. I am not capable of building this without AI. I will use AI to coach me (i.e., discuss what to do in the file, and possibly provide psuedocode if needed).

So this is not going to be some grand creation. It's going to be ass, to be honest. The point isn't to build something grand, it is to learn (holy cope). I'll likely employ agents later in the build to make it cool tho.

I will also be building this in the terminal using NeoVim, which I am completely new to. So this will be fun :/

I'll also be using TypeScript since I've only used JS in the past  

I will also be personally documenting this whole process in this file (written by yours truly)

---

## Documenting my steps

### Setting up

Doing this through terminal, so first I connect my GitHub and establish an SSH connection.

`brew install gh`
`gh auth login`

I don't want to go through a long setup process with NeoVim, so I am going to use LazyVim to get me a solid IDE off the bat.

`git clone https://github.com/LazyVim/starter ~/.config/nvim`

Then I ran the commands they provided in the setup guide.

Now I add this file and push it, this readme being the initial commit.

`cd ~/Documents/sea-turtle-tracker/`
`git add README.md`
`git commit -m "initial commit: readme`

Now, I am used to running `git push origin main` at this point, but the repository isn't established yet.

Instead, I run `gh repo create sea-turtle-tracker --public --source=. --push`

### Milestone 1: Establishing Stack and Getting Data

After creating this repo and pushing, I installed Claude Github so claude can see my repository.

Now, onto the first milestone which is establishing a stack and getting data. Here is what Claude recommended
to use a stack after I gave it some discussion.

**Stack, proposed by Claude**:
>
> - Frontend: React + Vite + TypeScript. Mapping will be done with MapLibre GL JS (free, no API key required) via react-map-gl, and deck.gl later if you want animated tracks. Vite is simple and fast, and it's what most teams use for SPAs. I'd skip Next.js, since you don't need server rendering here.
> - Backend: Node + Fastify (or Express) + TypeScr ipt, with Zod to validate data. It serves a small REST API.
> - Database: PostgreSQL with PostGIS. Tracks are geospatial points over time, and PostGIS lets you query "turtles within this region" or "distance traveled" in SQL. This is the choice that makes the project feel real on a resume. Use Drizzle or Prisma as the data layer.
> - Data ingestion: a Node script that pulls from a public dataset (Movebank or OBIS-SEAMAP), cleans it and loads it into Postgres.
> - AI/agent layer (milestone 4): the Anthropic SDK with tool use. An agent that can query your API ("where did turtle X tral in 2023?") and summarize or explain it. Later, an MCP server exposing my data is a good practice
> - Tooling: Docker Compose for Postgres/PostGIS, Vitest for tests, GitHub Actions for CI. Start as a single repo with client/ and server/ folders.

**Data**:
Claude's recommendation is to start small, this has a lot to do with licensing conflicts as well. One small set I know I can use without an licensing problems is the Dryad Dataset of [green turtle satellite tracks from Gorgona National Natural Park, Colombia](https://datadryad.org/dataset/doi:10.5061/dryad.8gtht773c). [Here](data/Amorocho_et_al_raw_argos.csv) is the dataset.

This is a good start, since I want to start simple. The main intent of this project--at least in its early-to-mid stages, is to learn, not to go for anything crazy.

Claude also referenced a backup, for later. It is a more comprehensive set, called **Movebank open study of Mediterranean Loggerheads**. The link Claude gave is bogus though. Since I'm not going with it now, I'll find it later.

> Avoid for now: OBIS-SEAMAP. It has lots of turtle data, but licences vary and you can't redistribute downloads unless they're CC0, which is risky for a public portfolio repo. -- Claude.

Yeah, we will see. If the data is good, I think I'll be fine. Half kidding. Time will tell. Lol.  

**Now, time to take a look at this DATA!** -- commit point

**The data has 7 columns: tag_id, lc (Argos quality class: 3, 2, 1, 0, A, B, Z), lat, lon, dateCOT (like 6/29/2012 8:23, Colombia time), ccl (shell length in cm) and ms_id (the turtle's number in the paper).**

Observations (made by both Claude and myself):

- Turtles stay close to home, within 150km of the Gorgona Island
- Quality is pretty low. 62% of the rows are class B, which has no accuracy estimate, and one is class Z (erroneous). Claude pointed out that some consecutive points imply impossible speeds *(these aren't the sea turtles from Surf's Up, after all)*
- The dates need to be parsed and stored as UTC, since they come as US-format text in UTC-5
- There are no missing values, duplicates, or antimeridian crossings

---

**Structuring the data**
This initial set will be structured using two tables:

**Table 1: Turtles** (10 rows)

- `id bigint` generated as an identity, primary key
- `tag_id text` unique, not null - tag's id from the csv, but separate from key as a design choice
- `ccl_cm numeric` shell length in cm
- `ms_id integer` turtle's number in the paper

**Table 2: Fixes (about 542 after dropping Z-grade rows)**

- `id bigint` generated as identity, primary key
- `turtle_id bigint` points to id column of turtles table (foreign key)
- `lc text, not null` The Argos quality class: [3,2,1,0,A,B]
- `location geography(Point, 4326)` meaning, points on map, and GPS standard longitude,latitude order
- `recorded_at timestamptz, not null` the moment of the fix, stored in UTC

---

Now I need to draft the schemas. I'll use Prisma, even though it doesn't support PostGIS's geography type.
That's ok, because Claude said I can use Prisma's raw SQL option (`$queryRaw` and `$executeRaw`).

This is my first project on this macbook, so I need to go ahead and install node, docker desktop, and primsa

```
>> brew install node
>> mkdir server && cd server
>> npm init -y
>> npm install -D prisma typescript
>> npm install @prisma/client
>> npx prisma init
```

---
**PROBLEM:** Prisma version 8.0.0.rc.39 (very new) is WACK. So I'm going to list the 7.x versions and tell Claude to pick
the one it recommends for me (the one it is most familiar with, the most stable release of 7.x)

listing the versions: `>> npm view prisma versions --json | grep '"7\.'`

I am going to use version 7.10.1, it's the newest stable release (not dev or integration)

```
npm install -D prisma@7.10.1
npm install @prisma/client@7.10.1
```

Now I have to delete the pisma.config.ts file that the new version made and confirm the version

```
rm ~/documents/sea-turtle-tracker/server/prisma.config.ts
npx prisma --version
npx prisma init
```  

One more thing is all the BS agent helper files that prisma init created that I did not in fact ask for...
I need to be more careful with `git add .`, because I added all that bullshit to the commit. oops.

```
rm -rf server/.agents server/.claude server/.windsurf server/.cursor server/skills-lock.json
cd ~/documents/sea-turtle-tracker/
printf '.agents/\n.claude/\n.windsurf/\n.cursor/\nskills-lock.json\n' >> server/.gitignore
git commit --amend --no-edit
git push origin main

mv prisma7.config.ts prisma.config.ts

```

Good to go problem solved amigo

---
**Note on Prisma** since the last time I used it was a while ago in my backend class. So I am noting what I am learning and being refreshed on. This information is from claude and put into my own words.

It is an **object relational mapper** (ORM) that resides in between the typescript and the database.  

It is used in three stages:

1. Describe the tables in [schema.prisma](server/prisma/schema.prisma): a plain text blueprint of the data
2. Migrate: this is where prisma compares the blueprint in the schema to the real database and writes SQL to make them match. Each change is saved as a numbered file in [/migrations](server/prisma/migrations/), so the DB's history lives in git
3. Generate the client: prisma builds a typescript library from the blueprint, so later the code can write `prisma.turtle.findmany()` with autocomplete and type-checking, instead of hand-written SQL.

The project config holds the settings, and the .env holds the secret address of the DB (info needed to access it)

**More on [schema.prisma](server/prisma/schema.prisma):**  
A schema.prisma has three kinds of blocks:

1. `generator`: says what code to build from the schema. I'm keeping the version init generated for me
2. `datasource`: says which database type to use (in this case, it's `postgresql`)
3. `model`: one per table, lines formatted as `name Type attributes`

Schema has now been built and verified.

One last thing with this prisma setup is I noticed dotenv/config is imported in the [prisma config](server/prisma.config.ts)
file but it is not in package.json. One thing claude taught me is while I was thinking of manually adding dotenv to package.json, since it is already in node_modules. however this is not a good practice and I should always run the command to install it and automatically update node_modules (if needed), package.json and package-lock.json. This is the command:

`>> cd server && npm i -D dotenv`  

I was not familiar with the -D option, it is short for --save-dev, and it records the package under devDependencies in the package file, meaning it is not needed at runtime in production. nice.

---

### Docker setup

**Docker will run postgres in a container, so I don't install a databse on my macbook**  
The first step is to make the compose file.  

I need to overwrite the DATABASE_URL in .env from what prisma init generated (which is prisma's local development db on my mac, to a docker address)  

The format for this URL is something I need to know:  
>DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE"

1. Overwrite Prisma's existing DATABASE_URL with the one of docker format above with actual values
2. write the docker compose file, which is going to be a small yaml file that says which image to run, which login to use, and which port to open.  

- validate the compose file: `>> docker compose config`
- start the shit up: `>> docker compose up -d`
- fetch process status: `>> docker compose ps`
- make sure PostGIS is recognized: `>> docker compose exec db psql -U turtle -d turtles -c "SELECT name FROM pg_available_extensions WHERE name = 'postgis';"`

---

### The first migration

1. Validate the schema: `>>cd server && npx prisma validate`
2. Connect to the DB: `npx prisma migrate dev --create-only --name init`  

**Note**: had to run `npx prisma migrate reset` at this point because prisma spotted the db extensions created by the postgis/postgis image and did not see them created in the migrations (because its empty)  

`>> cd server && npx prisma migrate dev`
`>> npx prisma migrate status` --> up to date with schema, good to go.

**One adjustment**: we need an index so a query like 'fixes inside this map rectangle' doesn't require a sequential scan. PostGIS uses a generalized search tree (GiST) for spatial data.

I don't want to edit the migration file though, I will do another migration

`>> npx prisma migrate dev --create-only --name add_fixes_location_gist`

And then put this line into the generated sql file:

`CREATE INDEX "fixes_location_gist_idx" ON "fixes" USING GIST ("location");`

Once that is in the file, I need to run `npx prisma migrate dev` to apply it

Problem: I was asked for a name, meaning prisma detected a difference between the schema and the db.

Claude gave me this command to see what prisma wants to change:
`npx prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --script`

The output is `DROP INDEX "fixes_location_gist_idx`. Prisma wants to do this because the schema doesn't declare it.
Prisma supports GiST indexes in the schema, including on `unsupported` columns, with `@@index`.

So I need to go into the fixes model in the schema and add an `@@index` on `location` with `type: Gist` and `map: "fixes_location_gist_idx` so the name matches what is in the database.

`@@index([location], type: Gist, map: "fixes_location_gist_idx")` >> this gets added to fixes in the [schema](server/prisma/schema.prisma)
Now, I run that big migrate diff command again, and there is no output, so my schema, migrations, and database all agree, and we are done with the database layer.

---

## Phase 2: Writing the Ingestion Script

### Pipeline of ingestion (plan, from claude)

>1. Parse the data by reading the CSV using `csv-parse` so everything arrives as strings
>2. Validate and clean with **Zod**. One schema per row that coerces `lat/lon/ccl/ms_id` to numbers, rejects out of range coordinates and drops `lc=Z`. Log how many rows dropped and why.
>3. Convert the date by using `dateCOT` which is US-formatted text in UTC-5. Parse it explicitly (month/day/year, hour, minute) and add 5 hours to get UTC. **Tip from claude**: avoid `new Date(12/08/2020...)` as it silently uses my laptops timezone and parses inconsistently. Also check the file for 12 vs 24 hr times and for seconds before I write the parser
>4. Load (turn the flat csv into the two tables described in the schema) - upsert turtles by `tag_id` through Prisma (the 10 turtles carry `ccl` and `ms_id`), keep a map of `tag_id -> id`, then insert fixes

#### 1.1 Prep  

**If the script is ran twice, fixes will duplicate**. An `INSERT` just adds a row. The database only refuses a new row if it breaks a rule, like the unique constraint on `turtles.tag_id`. But right now the `fixes` model has no such rule.

One option is to truncate first: start the script by wiping all rows from the fixes table, then insert everything fresh. This is a blunt tool though, it wipes everything including data from other sources I might include later. And a failure after the delete leaves me with an empty table unless it's all in one transaction.

So the better option is to make a unique constraint combined with an `ON CONFLICT DO NOTHING` sql statement.

**The constraint**: a unique rule on `(turtle_id, recorded_at)` says *a given turtle can only have one fix at a given moment*. Doing this is more robust because it is safe for re-runs, it can only add new rows if the CSV grows, and it doesn't delete anything. So the fixes model in the [schema](server/prisma/schema.prisma) is where I will write the unique constraint on those two fields.

Add `tsx` as a dev dependency and csv-parse and zod as runtime dependencies:

`>> cd server && npm install csv-parse zod`
`>>npm install -D tsx`

Add an ingest script in server/package.json so I can run it with `npm run ingest`.

This gets added in the scripts object: `"ingest": "tsx scripts/ingest.ts"`

#### 1.1 Writing the file

First, I need to read and parse the csv. Writing this myself with the help of google so will set tasks.

1. Read the CSV, parse it, print the row count and the first two rows. This is done by importing fs and csv-parse/sync, and calling the `readFileSync` method of the fs module, passing in a relative path to the csv, and an encoding format (utf-8). Then, I need to pass that string into `parse(<string>, columns: true)` (columnns option because I want it to use the first line as column names, so each row becomes an object (`{ tag_id: "...", lat: "...", ...}`)).

I did some eda and found that there are no empty columns, 543 rows, and here is the output from the line:
`rows.slice(0, 2).forEach(r => console.log(r));` where rows is from the `parse()` call:

> ```
> 543 rows
> First row:
> {
>   tag_id: '22130b',
>   lc: 'A',
>   lat: '2.966',
>   lon: '-78.174',
>   dateCOT: '6/20/2012 22:21',
>   ccl: '61',
>   ms_id: '10'
> }
> ```

Now, I need to use Zod. Why? `parse()` returns rows of strings with no guarantees. These fields need to be validated and assigned a type, using a Zod schema. TypeScript can't help, because types are checked and inferred at compile time, but my data arrives at runtimne from the file. Zod is used to close that gap, where I describe what a valid row looks like and Zod checks each real row against it at runtime.

I HAVE DECIDED TO MAKE SEPARATE MARKDOWN FILES IN A DOCUMENTATION FOLDER. Working with Zod at this step in the script is going to have [its own file](documents/zod.md). Cheers.
