import { zodResolver } from "@hookform/resolvers/zod";
import { DepositSchema } from "@matbett/shared";
import { useEffect, useMemo } from "react";
import { useForm, type UseFormReturn } from "react-hook-form";

import type { DepositFormData } from "@/types/hooks";

interface UseDepositFormOptions {
  initialData?: Partial<DepositFormData>;
}

export const useDepositForm = ({ initialData }: UseDepositFormOptions = {}): {
  formMethods: UseFormReturn<DepositFormData>;
} => {
  const defaultValues = useMemo<DepositFormData>(
    () => ({
      bookmakerAccountId: "",
      amount: 0,
      date: new Date(),
      code: "",
      ...initialData,
    }),
    [initialData]
  );

  const form = useForm<DepositFormData>({
    resolver: zodResolver(DepositSchema),
    defaultValues,
    mode: "onChange",
  });

  useEffect(() => {
    form.reset(defaultValues);
  }, [defaultValues, form]);

  return {
    formMethods: form,
  };
};
