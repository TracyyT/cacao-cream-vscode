#include <iostream>
#include <memory>
#include <vector>

namespace cacao {

template <typename T>
concept Weighable = requires(T t) { { t.weight() } -> std::convertible_to<double>; };

class Bean {
public:
    explicit Bean(double grams) noexcept : grams_{grams} {}
    [[nodiscard]] double weight() const { return grams_; }
    virtual ~Bean() = default;
private:
    double grams_ = 0.0;
};

template <Weighable T>
auto total(const std::vector<std::unique_ptr<T>>& items) -> double {
    double sum{};
    for (const auto& item : items) sum += item->weight();
    return sum;
}

}  // namespace cacao

int main() {
    std::vector<std::unique_ptr<cacao::Bean>> beans;
    beans.emplace_back(std::make_unique<cacao::Bean>(1.25));
    constexpr int kLimit = 10;
    std::cout << "Total: " << cacao::total(beans) << " / " << kLimit << '\n';
    return nullptr == beans.data() ? 1 : 0;
}
