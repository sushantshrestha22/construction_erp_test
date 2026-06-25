import { useState, useMemo } from "react";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  TableCaption,
} from "@/components/ui/Table";
import { cn } from "@/lib/utils/cn";

/**
 * Generic type for table data rows.
 */
export type FilterRow<T> = T;

/**
 * Props for the FilterComponent.
 * @template T - Shape of each data row.
 */
export interface FilterComponentProps<T extends Record<string, any>> {
  /** Complete dataset to be displayed in the table */
  data: T[];
  /** Column definitions: header text and accessor key */
  columns: { header: string; accessor: keyof T }[];
  /** Options for the dropdown filter */
  filterOptions: { label: string; value: string }[];
  /** Property of T to filter on */
  filterKey: keyof T;
  /** Optional table caption */
  caption?: string;
}

/**
 * A reusable filter component with a dropdown, Search and Clear buttons.
 * It displays the filtered rows using the project's Table component.
 */
export function FilterComponent<T extends Record<string, any>>({
  data,
  columns,
  filterOptions,
  filterKey,
  caption,
}: FilterComponentProps<T>) {
  // "All" option shows the whole dataset.
  const allOption = { label: "All", value: "" } as const;
  const options = [allOption, ...filterOptions];

  const [selected, setSelected] = useState<string>(allOption.value);
  const [searchText, setSearchText] = useState<string>("");
  const [appliedFilter, setAppliedFilter] = useState<string>("");
  const [appliedSearch, setAppliedSearch] = useState<string>("");

  const filteredData = useMemo(() => {
    let result = data;
    if (appliedFilter) {
      result = result.filter((row) => String(row[filterKey]) === appliedFilter);
    }
    if (appliedSearch) {
      const lowerSearch = appliedSearch.toLowerCase();
      result = result.filter((row) => 
        Object.values(row).some(val => String(val).toLowerCase().includes(lowerSearch))
      );
    }
    return result;
  }, [data, appliedFilter, filterKey, appliedSearch]);

  const handleSearch = () => {
    setAppliedFilter(selected);
    setAppliedSearch(searchText);
  };

  const handleClear = () => {
    setSelected(allOption.value);
    setSearchText("");
    setAppliedFilter("");
    setAppliedSearch("");
  };

  return (
    <div className={cn("flex flex-col space-y-4 p-4 bg-white/5 backdrop-blur-xl rounded-xl shadow-lg border border-white/20")}>
      {/* Filter Controls */}
      <div className="flex items-center space-x-2">
        <Select value={selected} onValueChange={setSelected}>
          <SelectTrigger className="w-48 bg-background">
            <SelectValue placeholder="Select filter" />
          </SelectTrigger>
          <SelectContent>
            {options.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <input 
          type="text" 
          placeholder="Search..." 
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 max-w-sm"
        />
        <Button onClick={handleSearch} className="px-4 py-2 rounded text-sm font-medium transition-colors bg-primary text-primary-foreground hover:bg-primary/90">
          Search
        </Button>
        <Button onClick={handleClear} className="px-4 py-2 rounded text-sm font-medium transition-colors bg-muted text-muted-foreground hover:bg-accent">
          Clear
        </Button>
      </div>

      {/* Table */}
      <Table>
        <TableHeader>
          <TableRow>
            {columns.map((col) => (
              <TableHead key={String(col.accessor)}>{col.header}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredData.length > 0 ? (
            filteredData.map((row, idx) => (
              <TableRow key={idx}>
                {columns.map((col) => (
                  <TableCell key={String(col.accessor)}>{String(row[col.accessor])}</TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={columns.length} className="h-24 text-center text-muted-foreground">
                Data not found
              </TableCell>
            </TableRow>
          )}
        </TableBody>
        {caption && <TableCaption>{caption}</TableCaption>}
      </Table>
    </div>
  );
}

export default FilterComponent;
