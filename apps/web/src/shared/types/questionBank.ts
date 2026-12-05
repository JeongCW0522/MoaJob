export type BankCategory = {
  id: number;
  name: string;
};

export type BankQuestion = {
  id: number;
  categoryId: number;
  question: string;
  answer: string;
};
