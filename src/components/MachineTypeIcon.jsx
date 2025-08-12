import { Cog, Factory, Disc, Hammer, Box } from "lucide-react";


export const getMachineTypeIcon = ( ) => {
  switch (type) {
    case "Lathe":
      return Cog;
    case "Milling":
      return Factory;
    case "Grinding":
      return Disc;
    case "Drill":
      return Hammer;
    default:
      return Box;
  }
};