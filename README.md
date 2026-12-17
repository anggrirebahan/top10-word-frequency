# Top-10 Word Frequency

Node program that reads lowercase ASCII text from `/input/<id>.in` and writes
the ten most frequent words to `/output/<id>.out`, one per line as
`<word> <count>`, sorted by count descending then word ascending.

Single byte scan with an open-addressing hash table and bounded top-10
selection. Standard library only.
