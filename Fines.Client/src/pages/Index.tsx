import {
    Button,
    Collapse,
    Flex,
    Group,
    Loader,
    NativeSelect,
    Paper,
    SimpleGrid,
    Table,
    Text,
    TextInput,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { useFines } from "../hooks/useFines";
import { FineTypeLabels, FineType } from "../enum/fineType";
import {
    IconAlertTriangleFilled,
    IconChevronDown,
    IconChevronUp,
    IconFilterFilled,
} from "@tabler/icons-react";
import { useState, useMemo } from "react";
import { DateInput } from "@mantine/dates";

export default function Index() {
    // UI state
    const [opened, { toggle }] = useDisclosure(false);

    // Filter state
    const [selectedFineType, setSelectedFineType] = useState<FineType | "">("");
    const [startDate, setStartDate] = useState<Date | null>(null);
    const [endDate, setEndDate] = useState<Date | null>(null);
    const [driverName, setDriverName] = useState("");
    const [vehicleRegNo, setVehicleRegNo] = useState("");

    // Fetch fines (SERVER-SIDE FILTERING)
    const { fines, loading, error } = useFines({
        fineType: selectedFineType || undefined,
        startDate,
        endDate,
        driverName,
        vehicleRegNo,
    });

    // Fine type dropdown options
    const fineTypes = useMemo(
        () => [
            { value: "", label: "Any" },
            ...Object.entries(FineTypeLabels).map(([key, label]) => ({
                value: key,
                label,
            })),
        ],
        []
    );

    const rows = fines.map((fine) => (
        <Table.Tr key={fine.id}>
            <Table.Td>{fine.fineNo}</Table.Td>
            <Table.Td>{fine.fineDate.toLocaleDateString()}</Table.Td>
            <Table.Td>{FineTypeLabels[fine.fineType]}</Table.Td>
            <Table.Td>{fine.vehicleRegNo}</Table.Td>
            <Table.Td>{fine.vehicleDriverName}</Table.Td>
        </Table.Tr>
    ));

    const clearFilters = () => {
        setSelectedFineType("");
        setStartDate(null);
        setEndDate(null);
        setDriverName("");
        setVehicleRegNo("");
    };

    return (
        <main>
            <h2>Index</h2>

            <Button onClick={toggle} mb="md" variant="subtle">
                <Group gap="xs">
                    <IconFilterFilled size={16} />
                    <Text>Filters</Text>
                    {opened ? <IconChevronUp size={16} /> : <IconChevronDown size={16} />}
                </Group>
            </Button>
            <Collapse in={opened}>
                <Paper shadow="xs" px="xl" py="md" mb="md">
                    <SimpleGrid cols={{ base: 1, sm: 2, md: 3, lg: 5 }} spacing="md">
                        <NativeSelect
                            data={fineTypes}
                            value={selectedFineType}
                            onChange={(event) =>
                                setSelectedFineType(event.currentTarget.value as FineType | "")
                            }
                            label="Fine Type"
                            w="100%"

                        />

                        <DateInput
                            label="Start date"
                            value={startDate}
                            onChange={(value) =>
                                setStartDate(value ? new Date(value) : null)
                            }
                            clearable
                            w="100%"
                        />

                        <DateInput
                            label="End date"
                            value={endDate}
                            onChange={(value) =>
                                setEndDate(value ? new Date(value) : null)
                            }
                            clearable
                            w="100%"
                        />

                        <TextInput
                            label="Vehicle Registration"
                            value={vehicleRegNo}
                            onChange={(e) => setVehicleRegNo(e.currentTarget.value)}
                            placeholder="e.g. AW45ATT"
                            w="100%"
                        />

                        <TextInput
                            label="Customer Name"
                            value={driverName}
                            onChange={(e) => setDriverName(e.currentTarget.value)}
                            placeholder="e.g. Paul Marks"
                            w="100%"
                        />

                    </SimpleGrid>
                    <Group mt="md" justify="flex-end">
                        <Button
                            variant="light"
                            color="gray"
                            onClick={clearFilters}
                            w={{ base: "100%", sm: "auto" }}
                        >
                            Clear filters
                        </Button>
                    </Group>
                </Paper>
            </Collapse>

            <Paper shadow="xs" p="xl">
                {loading ? (
                    <Loader />
                ) : error ? (
                    <Group gap="xs" c="red">
                        <IconAlertTriangleFilled size={16} />
                        <Text>{error}</Text>
                    </Group>
                ) : rows.length === 0 ? (
                    <Text c="dimmed">No fines match the selected filters.</Text>
                ) : (
                    <Table>
                        <Table.Thead>
                            <Table.Tr>
                                <Table.Th>Fine Number</Table.Th>
                                <Table.Th>Fine Date</Table.Th>
                                <Table.Th>Fine Type</Table.Th>
                                <Table.Th>Vehicle Registration</Table.Th>
                                <Table.Th>Customer Name</Table.Th>
                            </Table.Tr>
                        </Table.Thead>
                        <Table.Tbody>{rows}</Table.Tbody>
                    </Table>
                )}
            </Paper>
        </main>
    );
}
