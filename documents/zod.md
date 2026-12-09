# On using Zod in the [ingest script](../server/scripts/ingest.ts)  

### Context

**Zod Is used here because when I do this in the script:**

```
const fileContent = readFileSync('../data/Amorocho_et_al_raw_argos.csv', 'utf-8');
const rows = parse(fileContent, { columns: true });
```  

`rows` stores rows of strings with no guarantees--meaning, for example, '2.966' is text, and not a number, and nothing stops a row from having something wack like `lat: '9999'` or `lc: 'Q'`. TypeScript can't help with this because it only checks and infers types at compile time, but this data arrives at runtime. Zod is then used in this script to match the data against the schema (zod object) we define for the fields

Consulting claude for the types and rules we need to should enforce:  

> - `tag_id`: non-empty string.
> - `lc`: one of 3, 2, 1, 0, A, B, Z. --> find the method in docs to query a set
> - `lat`: number, from -90 to 90.
> - `lon`: number, from -180 to 180.
> - `ccl`: number, and positive (`.positive()`) also add a sanity check cap (look at data)
> - `ms_id`: whole number (`.int()`).
> - `dateCOT`: a non-empty string with a regex to match it for 'MM:DD:YYYY HH:MM'

The row schema is going to be built with a Zod object: `z.object`. This field takes an object whose keys are the column names and the values are the schemas for the respective field. Assign this to a `const rowSchema`.

Then, fill in each field using chaining. Zod schemas are built by calling methods one after another, and each method adds a rule.

- Strings --> `z.string()`, then use a minimum length method (need to look at docs for this)
- Numbers from text --> start from `z.coerce.number()`, then find the range methods u need. int --> `.int()`
- `lc` --> `z.enum()` takes an array of the allowed string values
- `dateCOT` --> `z.string()` plus a regex method. im not writing a regex expression, that's all u claude

Then, run it with `rowSchema.safeParse(row)` on each row. The docs tell me to use this one because it never throws and will return an object with a success flag. If true, the converted data is stored in `.data`. if false, the reasons are in `.error`.  

### Constructing the Zod Object (rowSchema)

```
import * as z from 'zod';

const rowSchema = z.object({
  tag_id: z.string().min(1),
  lc: z.enum(["3", "2", "1", "0", "A", "B", "Z"]),
  lat: z.coerce.number().min(-90).max(90),
  lon: z.coerce.number().min(-180).max(180),
  ccl: z.coerce.number().positive().max(200),
  ms_id: z.coerce.number().positive().int(),
  // regex written by claude because I don't write regexes because thats kinda gay
  dateCOT: z.string().regex(/^\d{1,2}\/\d{1,2}\/\d{4} \d{1,2}:\d{2}$/)
});

```
