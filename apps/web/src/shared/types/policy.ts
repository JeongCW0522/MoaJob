export type PolicyClause = {
  title: string;
  content: string;
};

export type Policy = {
  title: string;
  effectiveDate: string;
  clauses: PolicyClause[];
};
