document.addEventListener('DOMContentLoaded', () => {
    // State
    let packets = [];

    // DOM Elements - Inputs
    const sellerNameInput = document.getElementById('sellerName');
    const buyerNameInput = document.getElementById('buyerName');
    const commodityNameInput = document.getElementById('commodityName');
    const pricePerKgInput = document.getElementById('pricePerKg');
    const priceUnitInput = document.getElementById('priceUnit');
    const deductionPerPacketInput = document.getElementById('deductionPerPacket');
    const packetWeightInput = document.getElementById('packetWeightInput');

    // DOM Elements - Actions
    const addPacketBtn = document.getElementById('addPacketBtn');
    const importPacketsInput = document.getElementById('importPacketsInput');
    const generateBillBtn = document.getElementById('generateBillBtn');
    const printBillBtn = document.getElementById('printBillBtn');
    const downloadBillBtn = document.getElementById('downloadBillBtn');
    const editBillBtn = document.getElementById('editBillBtn');

    // DOM Elements - Packet List
    const packetList = document.getElementById('packetList');
    const packetCountSpan = document.getElementById('packetCount');
    const totalWeightStrSpan = document.getElementById('totalWeightStr');

    // DOM Elements - Bill Section
    const billContainer = document.getElementById('billContainer');
    const emptyState = document.getElementById('emptyState');

    // DOM Elements - Bill Output
    const billDate = document.getElementById('billDate');
    const billSeller = document.getElementById('billSeller');
    const billBuyer = document.getElementById('billBuyer');
    const billCommodity = document.getElementById('billCommodity');
    const billRate = document.getElementById('billRate');
    const billPackets = document.getElementById('billPackets');
    const billGrossWeight = document.getElementById('billGrossWeight');
    const billDeductionRate = document.getElementById('billDeductionRate');
    const billTotalDeduction = document.getElementById('billTotalDeduction');
    const billNetWeight = document.getElementById('billNetWeight');
    const billTotalAmount = document.getElementById('billTotalAmount');

    // Utility: Format Currency
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 2
        }).format(amount);
    };

    // Add Packet Logic
    const addPacket = () => {
        const weight = parseFloat(packetWeightInput.value);
        if (isNaN(weight) || weight <= 0) {
            alert('Please enter a valid weight.');
            return;
        }

        packets.push(weight);
        packetWeightInput.value = '';
        packetWeightInput.focus();
        updatePacketList();
    };

    // Remove Packet Logic
    const removePacket = (index) => {
        packets.splice(index, 1);
        updatePacketList();
    };

    // Update Packet List UI
    const updatePacketList = () => {
        packetList.innerHTML = '';
        let totalWeight = 0;

        packets.forEach((weight, index) => {
            totalWeight += weight;

            const li = document.createElement('li');

            const infoDiv = document.createElement('div');
            const indexSpan = document.createElement('span');
            indexSpan.className = 'packet-index';
            indexSpan.textContent = `#${index + 1}`;

            const weightSpan = document.createElement('span');
            weightSpan.className = 'packet-weight';
            weightSpan.textContent = `${weight.toFixed(2)} Kg`;

            infoDiv.appendChild(indexSpan);
            infoDiv.appendChild(weightSpan);

            const editBtn = document.createElement('button');
            editBtn.className = 'btn btn-secondary';
            editBtn.style.padding = '0.25rem 0.5rem';
            editBtn.innerHTML = `
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-pencil"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
            `;
            editBtn.onclick = () => {
                const newWeight = prompt(`Enter new weight for packet #${index + 1}:`, packets[index]);
                if (newWeight !== null) {
                    const parsed = parseFloat(newWeight);
                    if (!isNaN(parsed) && parsed > 0) {
                        packets[index] = parsed;
                        updatePacketList();
                    } else {
                        alert('Invalid weight entered.');
                    }
                }
            };

            const removeBtn = document.createElement('button');
            removeBtn.className = 'btn btn-danger';
            removeBtn.innerHTML = `
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-trash-2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
            `;
            removeBtn.onclick = () => removePacket(index);

            const actionsDiv = document.createElement('div');
            actionsDiv.style.display = 'flex';
            actionsDiv.style.gap = '0.5rem';
            actionsDiv.appendChild(editBtn);
            actionsDiv.appendChild(removeBtn);

            li.appendChild(infoDiv);
            li.appendChild(actionsDiv);
            packetList.appendChild(li);
        });

        packetCountSpan.textContent = packets.length;
        totalWeightStrSpan.textContent = totalWeight.toFixed(2);

        // Scroll to bottom of list
        packetList.scrollTop = packetList.scrollHeight;
    };

    // Generate Bill Logic
    const generateBill = () => {
        // Validation
        const seller = sellerNameInput.value.trim() || 'Cash';
        const buyer = buyerNameInput.value.trim() || 'Cash';
        const commodity = commodityNameInput.value.trim() || 'Commodity';
        const rate = parseFloat(pricePerKgInput.value);
        const deduction = parseFloat(deductionPerPacketInput.value) || 0;
        const priceUnitVal = parseFloat(priceUnitInput.value);

        if (isNaN(rate) || rate <= 0) {
            alert('Please enter a valid Price rate.');
            return;
        }

        if (packets.length === 0) {
            alert('Please add at least one packet.');
            return;
        }

        // Calculations
        const count = packets.length;
        const grossWeight = packets.reduce((sum, w) => sum + w, 0);
        const totalDeduction = count * deduction;
        const netWeight = grossWeight - totalDeduction;
        const totalAmount = netWeight * (rate / priceUnitVal);

        // Populate Bill UI
        const today = new Date();
        billDate.textContent = today.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });

        billSeller.textContent = seller;
        billBuyer.textContent = buyer;
        billCommodity.textContent = commodity;

        const unitLabel = priceUnitInput.options[priceUnitInput.selectedIndex].text;
        billRate.textContent = `${formatCurrency(rate)} ${unitLabel.replace('per ', '/ ')}`;
        billPackets.textContent = count;
        billGrossWeight.textContent = `${grossWeight.toFixed(2)} Kg`;

        billDeductionRate.textContent = `${deduction.toFixed(2)} Kg`;
        billTotalDeduction.textContent = `- ${totalDeduction.toFixed(2)} Kg`;

        billNetWeight.textContent = `${netWeight.toFixed(2)} Kg`;
        billTotalAmount.textContent = formatCurrency(totalAmount);

        // Populate Breakdown
        const tablesContainer = document.getElementById('tablesContainer');
        tablesContainer.innerHTML = '';

        if (packets.length > 0) {
            const rows = 10;
            const maxCols = 3;
            const packetsPerTable = rows * maxCols; // 40

            const numTables = Math.ceil(packets.length / packetsPerTable);

            for (let t = 0; t < numTables; t++) {
                const tableStartIndex = t * packetsPerTable;
                const tableEndIndex = Math.min((t + 1) * packetsPerTable, packets.length);
                const tablePackets = packets.slice(tableStartIndex, tableEndIndex);

                const cols = Math.min(4, Math.ceil(tablePackets.length / rows));

                const tableDiv = document.createElement('div');
                tableDiv.className = 'table-responsive';
                if (t > 0 && t % 2 === 0) {
                    tableDiv.classList.add('page-break');
                }

                const table = document.createElement('table');
                table.className = 'breakdown-table';

                // Create Header
                const thead = document.createElement('thead');
                const headerRow = document.createElement('tr');
                for (let c = 0; c < cols; c++) {
                    const th1 = document.createElement('th');
                    th1.textContent = 'Sr. No.';
                    const th2 = document.createElement('th');
                    th2.textContent = 'Weight (kg)';
                    headerRow.appendChild(th1);
                    headerRow.appendChild(th2);
                }
                thead.appendChild(headerRow);
                table.appendChild(thead);

                // Create Body
                const tbody = document.createElement('tbody');
                const actualRows = Math.min(rows, tablePackets.length);
                for (let r = 0; r < actualRows; r++) {
                    const tr = document.createElement('tr');
                    for (let c = 0; c < cols; c++) {
                        const localIdx = c * rows + r;
                        const globalIdx = tableStartIndex + localIdx;

                        const tdSr = document.createElement('td');
                        const tdWt = document.createElement('td');

                        if (localIdx < tablePackets.length) {
                            tdSr.textContent = globalIdx + 1;
                            tdWt.textContent = packets[globalIdx].toFixed(2);
                        }
                        tr.appendChild(tdSr);
                        tr.appendChild(tdWt);
                    }
                    tbody.appendChild(tr);
                }
                table.appendChild(tbody);

                // Create Footer (Subtotal of 10 packets)
                const tfoot = document.createElement('tfoot');
                const footerRow = document.createElement('tr');
                footerRow.style.backgroundColor = '#FAFAFA';

                for (let c = 0; c < cols; c++) {
                    let colSum = 0;
                    for (let r = 0; r < rows; r++) {
                        const localIdx = c * rows + r;
                        const globalIdx = tableStartIndex + localIdx;
                        if (localIdx < tablePackets.length) {
                            colSum += packets[globalIdx];
                        }
                    }

                    const tdLabel = document.createElement('td');
                    tdLabel.innerHTML = '<strong>Total</strong>';

                    const tdSum = document.createElement('td');
                    if (colSum > 0) {
                        tdSum.innerHTML = `<strong>${colSum.toFixed(2)}</strong>`;
                    }

                    footerRow.appendChild(tdLabel);
                    footerRow.appendChild(tdSum);
                }
                tfoot.appendChild(footerRow);
                table.appendChild(tfoot);

                tableDiv.appendChild(table);

                tablesContainer.appendChild(tableDiv);
            }
        }

        // Toggle UI
        emptyState.style.display = 'none';
        billContainer.style.display = 'block';

        // Scroll to bill on mobile
        if (window.innerWidth <= 768) {
            billContainer.scrollIntoView({ behavior: 'smooth' });
        }
    };

    // Event Listeners
    addPacketBtn.addEventListener('click', addPacket);

    // Import Packets Logic
    importPacketsInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const content = event.target.result;
            const rawValues = content.split(/[\n,;\s]+/);

            let addedCount = 0;
            rawValues.forEach(val => {
                const weight = parseFloat(val.trim());
                if (!isNaN(weight) && weight > 0) {
                    packets.push(weight);
                    addedCount++;
                }
            });

            if (addedCount > 0) {
                updatePacketList();
                alert(`Successfully imported ${addedCount} packets.`);
            } else {
                alert('No valid weights found in the file.');
            }

            importPacketsInput.value = '';
        };
        reader.readAsText(file);
    });

    // Add packet on Enter key press
    packetWeightInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addPacket();
        }
    });

    generateBillBtn.addEventListener('click', generateBill);

    printBillBtn.addEventListener('click', () => {
        window.print();
    });

    downloadBillBtn.addEventListener('click', async () => {
        const billElement = document.getElementById('billContainer');

        // Hide actions before capturing
        const actions = document.querySelector('.bill-actions');
        actions.style.display = 'none';

        try {
            const canvas = await html2canvas(billElement, {
                scale: 2,
                useCORS: true,
                logging: false
            });

            const imgData = canvas.toDataURL('image/jpeg', 1.0);

            const pdfWidth = 210;
            const pageHeight = 297;

            const imgWidth = pdfWidth;
            const imgHeight = (canvas.height * pdfWidth) / canvas.width;

            const { jsPDF } = window.jspdf;
            const pdf = new jsPDF('p', 'mm', 'a4');

            let heightLeft = imgHeight;
            let position = 0;

            pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
            heightLeft -= pageHeight;

            while (heightLeft > 0) {
                position = heightLeft - imgHeight;
                pdf.addPage();
                pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
                heightLeft -= pageHeight;
            }

            pdf.save('AgriBill_Invoice.pdf');
        } catch (error) {
            console.error('PDF Generation Error:', error);
            alert('Failed to generate PDF. Please try again.');
        } finally {
            actions.style.display = 'flex';
        }
    });

    editBillBtn.addEventListener('click', () => {
        // Scroll back to top on mobile
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
});
