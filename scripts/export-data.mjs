// Prints the sample content as JSON, to fill the backend's database.
import { products, songs } from "../src/data/library.ts";
import { shlokas } from "../src/data/shlokas.ts";

console.log(JSON.stringify({ shlokas, songs, products }, null, 2));
