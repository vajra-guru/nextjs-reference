export default {
  "*": [
    "biome format --write --files-ignore-unknown=true --no-errors-on-unmatched",
    // Project-wide checks take no filename arguments.
    () => "npm run verify",
  ],
};
