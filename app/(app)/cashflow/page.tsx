import Header from "@/components/Header";
import CashflowWorkspace from "@/components/CashflowWorkspace";

export default function CashFlowPage() {
  return (
    <>
      <Header title="Cash Flow" subtitle="Движение средств: доходы и расходы" />
      <CashflowWorkspace />
    </>
  );
}
