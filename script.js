document.addEventListener('DOMContentLoaded', () => {
    try {
        const slider = document.getElementById('claimSlider');
        const sliderValueDisplay = document.getElementById('sliderValue');

        // Elements
        const earlyPrincipal = document.getElementById('earlyPrincipal');
        const earlyTotal = document.getElementById('earlyTotal');
        const earlyBar = document.getElementById('earlyBar');

        const litPrincipal = document.getElementById('litPrincipal');
        const litInterest = document.getElementById('litInterest');
        const litAttorney = document.getElementById('litAttorney');
        const litCourt = document.getElementById('litCourt');
        const litEnforcementAttorney = document.getElementById('litEnforcementAttorney');
        const litCollectionFee = document.getElementById('litCollectionFee');
        const litEnforcementExp = document.getElementById('litEnforcementExp');
        const litTotal = document.getElementById('litTotal');

        const barBase = document.getElementById('barBase');
        const barInterest = document.getElementById('barInterest');
        const barAttorney = document.getElementById('barAttorney');
        const barCourt = document.getElementById('barCourt');
        const barEnfAttorney = document.getElementById('barEnfAttorney');
        const barCollection = document.getElementById('barCollection');
        const barEnfExp = document.getElementById('barEnfExp');

        const costDiff = document.getElementById('costDiff');

        // Interactive Elements for Hover
        const costItems = document.querySelectorAll('.cost-item');
        const visualBars = document.querySelectorAll('.visual-bar');

        const formatCurrency = (amount) => {
            return new Intl.NumberFormat('tr-TR', {
                style: 'decimal',
                minimumFractionDigits: 0,
                maximumFractionDigits: 0
            }).format(amount) + ' ₺';
        };

        const updateCalculations = () => {
            const principal = parseInt(slider.value);

            sliderValueDisplay.textContent = new Intl.NumberFormat('tr-TR').format(principal);

            // --- Scenario 1: Early Payment ---
            earlyPrincipal.textContent = formatCurrency(principal);
            earlyTotal.textContent = formatCurrency(principal);

            // --- Scenario 2: Litigation Costs (User Formulas) ---

            // 1. Interest: 24% annual, 90 days
            // Formula: Principal * 0.24 * (90/365)
            const interest = principal * 0.24 * (90 / 365);

            // 2. Attorney Fee (İlam Vekalet)
            // Rule: < 45,000 -> Fee = Principal
            // Rule: >= 45,000 -> Fee = 45,000
            let attorneyFee;
            if (principal < 45000) {
                attorneyFee = principal;
            } else {
                attorneyFee = 45000;
            }

            // 3. Court Expenses (Yargılama Gideri): Fixed 3,155 TL
            const courtExp = 3155;

            // 4. Takip Çıkışı (Enforcement Base)
            // Formula: Principal + Interest + Attorney + Court Exp
            const takipCikisi = principal + interest + attorneyFee + courtExp;

            // 5. Collection Fee (Tahsil Harcı)
            // Formula: Takip Çıkışı * 4.55%
            const collectionFee = takipCikisi * 0.0455;

            // 6. Enforcement Expenses (İcra Masrafı): Fixed 850 TL
            const enforcementExp = 850;

            // 7. Enforcement Attorney Fee (İcra Vekalet)
            // Formula: Takip Çıkışı * 16% (for first 600k, max slider is 300k so always 16%)
            const enforcementAttorney = takipCikisi * 0.16;

            const totalLitigation = takipCikisi + collectionFee + enforcementExp + enforcementAttorney;

            // Text Updates
            litPrincipal.textContent = formatCurrency(principal);
            litInterest.textContent = formatCurrency(interest);
            litAttorney.textContent = formatCurrency(attorneyFee);
            litCourt.textContent = formatCurrency(courtExp);
            litEnforcementAttorney.textContent = formatCurrency(enforcementAttorney);
            litCollectionFee.textContent = formatCurrency(collectionFee);
            litEnforcementExp.textContent = formatCurrency(enforcementExp);
            litTotal.textContent = formatCurrency(totalLitigation);

            costDiff.textContent = formatCurrency(totalLitigation - principal);

            // Visual Bar Updates
            // We use totalLitigation as 100% height for the container
            const getPercent = (val) => (val / totalLitigation) * 100;

            // Early Payment Bar (relative to Litigation Total)
            earlyBar.style.height = `${getPercent(principal)}%`;

            // Litigation Bars (Stacked)
            barBase.style.height = `${getPercent(principal)}%`;
            barInterest.style.height = `${getPercent(interest)}%`;
            barAttorney.style.height = `${getPercent(attorneyFee)}%`;
            barCourt.style.height = `${getPercent(courtExp)}%`;
            barEnfAttorney.style.height = `${getPercent(enforcementAttorney)}%`;
            barCollection.style.height = `${getPercent(collectionFee)}%`;
            barEnfExp.style.height = `${getPercent(enforcementExp)}%`;
        };

        // Interaction: Synchronized Hover
        const handleHover = (e) => {
            const type = e.currentTarget.dataset.type;
            if (!type) return;

            document.querySelectorAll(`[data-type="${type}"]`).forEach(el => {
                el.classList.add('active');
            });
        };

        const handleHoverOut = () => {
            document.querySelectorAll('.active').forEach(el => {
                el.classList.remove('active');
            });
        };

        // Attach listeners
        costItems.forEach(item => {
            item.addEventListener('mouseenter', handleHover);
            item.addEventListener('mouseleave', handleHoverOut);
        });

        visualBars.forEach(bar => {
            bar.addEventListener('mouseenter', handleHover);
            bar.addEventListener('mouseleave', handleHoverOut);
        });

        slider.addEventListener('input', updateCalculations);

        // Initial Call
        updateCalculations();

    } catch (error) {
        console.error("Calculator Error:", error);
    }
});
