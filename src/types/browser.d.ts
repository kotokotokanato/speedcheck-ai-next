export {};

declare global {
  interface Window {
    __SPEEDCHECK_MOCK_SCENARIO__?:
      | "success"
      | "loaded_delay"
      | "partial"
      | "failed"
      | "slow_success";
  }

  interface Navigator {
    connection?: {
      effectiveType?: string;
      saveData?: boolean;
      addEventListener?: (type: "change", listener: EventListener) => void;
      removeEventListener?: (type: "change", listener: EventListener) => void;
    };
  }
}
